# /// script
# requires-python = ">=3.10"
# dependencies = ["mcp>=2,<3"]
# ///
"""cry-tools: personal MCP server. Add a tool with @mcp.tool()."""
import json
import os
import subprocess
from datetime import datetime
from pathlib import Path

import scan
from mcp.server.mcpserver import MCPServer

mcp = MCPServer("cry-tools")

ROOTS = [Path(p).expanduser().resolve() for p in os.environ.get("CRY_SCAN_ROOTS", "~/Desktop").split(os.pathsep)]
SKIP = {"node_modules", ".git", ".venv", "venv", "__pycache__", "data", "dist", "build"}
NAMES = {"CLAUDE.md", "SKILL.md", ".mcp.json"}
MARKETPLACE = "cryskill"
KINDS = {"new-rule", "rule-change", "correction", "workflow"}


def _allowed(path: Path) -> bool:
    return any(path == root or root in path.parents for root in ROOTS)


@mcp.tool()
def list_claude_projects(max_depth: int = 4) -> str:
    """List CLAUDE.md, SKILL.md and .mcp.json files under the configured root folders."""
    hits = []
    for root in ROOTS:
        for dirpath, dirs, files in os.walk(root):
            depth = len(Path(dirpath).relative_to(root).parts)
            dirs[:] = [name for name in dirs if name not in SKIP and (not name.startswith(".") or name == ".claude")]
            if depth >= max_depth:
                dirs.clear()
            hits += [str(Path(dirpath, name)) for name in files if name in NAMES]
    return "\n".join(sorted(hits)) or "Nothing found."


@mcp.tool()
def read_claude_file(path: str) -> str:
    """Read one CLAUDE.md, SKILL.md or .mcp.json, only inside the configured root folders."""
    target = Path(path).expanduser().resolve()
    if target.name not in NAMES or not _allowed(target):
        return f"Refused: only {sorted(NAMES)} inside {[str(root) for root in ROOTS]}."
    return target.read_text(encoding="utf-8", errors="replace")


@mcp.tool()
def debt_ledger(repo: str, marker: str = "shortcut") -> str:
    """List every '<marker>: <limit>, <upgrade>' comment in a repo, grouped by file; flags rows with no upgrade trigger."""
    root = Path(repo).expanduser().resolve()
    if not root.is_dir():
        return f"Not a folder: {root}"
    pattern = rf"(#|//|/[*]|--) ?{marker}:"
    result = subprocess.run(
        ["git", "grep", "--no-index", "--exclude-standard", "-nE", pattern],
        cwd=root, capture_output=True, text=True, check=False,
    )
    if result.returncode not in (0, 1):
        return f"git grep failed: {result.stderr.strip()}"
    rows, no_trigger = [], 0
    for line in result.stdout.splitlines():
        location, _, text = line.partition(f"{marker}:")
        file_line = location.rsplit(":", 1)[0]
        note = text.strip()
        if "," not in note:
            no_trigger += 1
            note += "  [no-trigger]"
        rows.append(f"{file_line} {note}")
    if not rows:
        return "No shortcut debt. Clean ledger."
    return "\n".join(rows + [f"{len(rows)} markers, {no_trigger} with no trigger."])



def _is_clone(folder: Path) -> bool:
    manifest = folder / ".claude-plugin" / "marketplace.json"
    try:
        return json.loads(manifest.read_text()).get("name") == MARKETPLACE
    except (OSError, ValueError):
        return False


def _find_clone() -> Path | None:
    # The installed plugin runs from Claude Code's cache, so the clone is found via CRY_REPO,
    # this file's parents, or any path recorded in ~/.claude/plugins/known_marketplaces.json.
    if os.environ.get("CRY_REPO"):
        return Path(os.environ["CRY_REPO"]).expanduser().resolve()
    candidates = list(Path(__file__).resolve().parents)
    record = Path("~/.claude/plugins/known_marketplaces.json").expanduser()
    if record.exists():
        stack = [json.loads(record.read_text())]
        while stack:
            node = stack.pop()
            if isinstance(node, dict):
                stack += node.values()
            elif isinstance(node, list):
                stack += node
            elif isinstance(node, str) and node.startswith(("/", "~")):
                candidates.append(Path(node).expanduser())
    return next((folder for folder in candidates if _is_clone(folder)), None)


@mcp.tool()
def log_learning(project: str, kind: str, text: str) -> str:
    """Append a candidate rule to LEARNINGS.md at the root of the cry-skill clone. kind: new-rule, rule-change, correction or workflow."""
    if kind not in KINDS:
        return f"Refused: kind must be one of {sorted(KINDS)}."
    clone = _find_clone()
    if clone is None:
        return "cry-skill clone not found: set CRY_REPO or add the marketplace from a local clone."
    inbox = clone / "LEARNINGS.md"
    with inbox.open("a", encoding="utf-8") as handle:
        if handle.tell() == 0:
            handle.write("# Learnings\n\nCandidate rules from projects. Promote them with the cry-evolve skill.\n")
        handle.write(f"\n## {datetime.now().astimezone().date()} | {project} | {kind}\n\n{text.strip()}\n")
    return f"Logged to {inbox}"


@mcp.tool()
def read_scan(path: str, pages: str = "", positions: bool = False, keep: bool = True, force: bool = False) -> str:
    """OCR a scanned PDF or a photo (Vietnamese and English) on this machine and return its text.

    pages: "1-3,7", empty for all, at most 10 scanned pages per call. positions: prefix each line with its height
    on the page in percent, for crop_scan. keep=False stores nothing on disk (identity documents). force: OCR pages
    that already have a text layer.
    """
    try:
        return scan.read(path, pages, positions, keep, force)
    except scan.ScanError as error:
        return f"Failed: {error}"


@mcp.tool()
def crop_scan(path: str, top: float, bottom: float, page: int = 1) -> str:
    """Save one horizontal strip of a scan or photo as PNG and return its path, to look at a formula, table or figure.

    top and bottom are percentages of the page height, as given by read_scan with positions=True.
    """
    try:
        return scan.crop(path, top, bottom, page)
    except scan.ScanError as error:
        return f"Failed: {error}"


if __name__ == "__main__":
    mcp.run()
