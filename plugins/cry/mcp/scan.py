"""OCR of scans and photos on this machine, so that Claude reads text instead of images."""
import hashlib
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

CACHE = Path("~/.cache/cry-tools").expanduser()
SOURCE = Path(__file__).with_name("ocr.swift")
IMAGES = {".jpg", ".jpeg", ".png", ".heic", ".tif", ".tiff", ".bmp", ".webp"}
MAX_PAGES = 10
MAX_CHARS = 20_000
MIN_TEXT = 40
NOTE = (
    "Note: OCR text. Accents and digits can be wrong, tables come out column by column, formulas are unreliable. "
    "Look at a crop_scan of the area before using such a value."
)


class ScanError(Exception):
    pass


def _run(*command) -> str:
    result = subprocess.run([str(part) for part in command], capture_output=True, text=True, check=False)
    if result.returncode:
        raise ScanError(f"{Path(command[0]).name} failed: {result.stderr.strip()[:400]}")
    return result.stdout


def _need(tool: str, hint: str) -> str:
    path = shutil.which(tool)
    if path is None:
        raise ScanError(f"{tool} is not installed ({hint}).")
    return path


def _private(folder: Path) -> Path:
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    return folder


def _vision() -> Path | None:
    """Compiled Vision helper, built once per version of ocr.swift. None when this machine cannot build it."""
    if sys.platform != "darwin" or shutil.which("swiftc") is None:
        return None
    binary = CACHE / f"ocr-{hashlib.sha256(SOURCE.read_bytes()).hexdigest()[:12]}"
    if not binary.exists():
        with tempfile.TemporaryDirectory(dir=_private(CACHE)) as folder:
            built = Path(folder, "ocr")
            _run("swiftc", SOURCE, "-o", built)
            built.replace(binary)
    return binary


def _ocr(images: list[Path], positions: bool) -> list[str]:
    helper = _vision()
    if helper:
        flags = ["--positions"] if positions else []
        return [text.strip() for text in _run(helper, "text", *flags, *images).split("\f")]
    tesseract = _need("tesseract", "needs the vie and eng language data")
    return [_run(tesseract, image, "-", "-l", "vie+eng").strip() for image in images]


def _source(path: str) -> Path:
    target = Path(path).expanduser().resolve()
    if not target.is_file():
        raise ScanError(f"No such file: {target}")
    if target.suffix.lower() not in IMAGES | {".pdf"}:
        raise ScanError(f"Not a PDF or image: {target.name}")
    return target


def _render(pdf: Path, page: int, folder: Path) -> Path:
    out = folder / f"page-{page}"
    _run(_need("pdftoppm", "part of poppler"), "-r", 200, "-gray", "-png", "-singlefile", "-f", page, "-l", page, pdf, out)
    return out.with_suffix(".png")


def _page_count(pdf: Path) -> int:
    info = _run(_need("pdfinfo", "part of poppler"), pdf)
    return next(int(line.split()[1]) for line in info.splitlines() if line.startswith("Pages:"))


def _parse_pages(pages: str, total: int) -> list[int]:
    if not pages.strip():
        return list(range(1, total + 1))
    wanted = set()
    try:
        for part in pages.split(","):
            first, _, last = part.partition("-")
            wanted.update(range(int(first), min(int(last or first), total) + 1))
    except ValueError:
        raise ScanError(f'pages must look like "1-3,7", got "{pages}"') from None
    return sorted(page for page in wanted if 1 <= page <= total)


def _has_text(pdf: Path, page: int) -> bool:
    text = _run(_need("pdftotext", "part of poppler"), "-f", page, "-l", page, pdf, "-")
    return len("".join(text.split())) >= MIN_TEXT


def read(path: str, pages: str = "", positions: bool = False, keep: bool = True, force: bool = False) -> str:
    target = _source(path)
    is_pdf = target.suffix.lower() == ".pdf"
    wanted = _parse_pages(pages, _page_count(target)) if is_pdf else [1]
    if not wanted:
        raise ScanError("No such page.")
    notes = []
    if is_pdf and not force:
        texted = [page for page in wanted if _has_text(target, page)]
        wanted = [page for page in wanted if page not in texted]
        if texted:
            notes.append(f"Pages {texted} already have a text layer: read them with markitdown or pdftotext -layout.")
        if not wanted:
            return "\n".join(notes)
    wanted, later = wanted[:MAX_PAGES], wanted[MAX_PAGES:]
    if later:
        notes.append(f'{len(later)} scanned pages left: call again with pages="{",".join(map(str, later[:MAX_PAGES]))}".')

    with tempfile.TemporaryDirectory() as scratch:
        digest = hashlib.sha256(target.read_bytes()).hexdigest()[:16]
        store = _private(CACHE / "scans" / digest) if keep else Path(scratch)
        kind = "positions" if positions else "text"
        files = {page: store / f"page-{page:03d}.{kind}.txt" for page in wanted}
        missing = [page for page in wanted if not files[page].exists()]
        images = [_render(target, page, Path(scratch)) if is_pdf else target for page in missing]
        for page, text in zip(missing, _ocr(images, positions) if missing else [], strict=True):
            files[page].write_text(text, encoding="utf-8")
        body = "\n\n".join(f"--- page {page} ---\n{files[page].read_text(encoding='utf-8')}" for page in wanted)

    if len(body) > MAX_CHARS:
        body = body[:MAX_CHARS]
        notes.append(f"Cut at {MAX_CHARS} characters" + (f"; full pages in {store}." if keep else "; ask for fewer pages."))
    return "\n\n".join([body, *notes, NOTE])


def crop(path: str, top: float, bottom: float, page: int = 1) -> str:
    target = _source(path)
    if not 0 <= top < bottom <= 100:
        raise ScanError("top and bottom are percentages of the page height, 0 <= top < bottom <= 100.")
    helper = _vision()
    if helper is None:
        raise ScanError("Cropping needs macOS with the Xcode command line tools: read that page as an image instead.")
    handle, out = tempfile.mkstemp(prefix="crop-", suffix=".png")
    os.close(handle)
    with tempfile.TemporaryDirectory() as scratch:
        image = _render(target, page, Path(scratch)) if target.suffix.lower() == ".pdf" else target
        _run(helper, "crop", image, top, bottom, out)
    return out
