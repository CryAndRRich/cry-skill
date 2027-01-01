"""Remind Claude which cry skill to load: at session start, and when a prompt mentions a skill's topic.

A new skill needs an entry in TOPICS and a row in the cry-core table.
"""
import json
import re
import sys
import unicodedata

START = (
    "Before the first task of this session, load the cry:cry-core skill with the Skill tool, then every other cry "
    "skill its table lists for the task. After a compact or resume, load again any whose text is no longer in context."
)
TOPICS = {
    "cry-code": r"(?<!claude )\bcode\b|refactor|\bbugs?\b|sửa lỗi|\bhàm\b|\bfunctions?\b|\bscripts?\b|unit ?test|dead code|\w\.(py|js|ts)\b",
    "cry-repo": r"readme|cấu trúc (thư mục|dự án|repo)|gitignore|(tạo|mở) (repo|dự án|project)|(dọn|sắp xếp) (lại )?(repo|thư mục)|publish",
    "cry-server": r"\bserver\b|tiến độ|\bssh\b|\bgpus?\b|\bvram\b|nvidia-smi|nohup",
    "cry-ml": r"\btrain(ing)?\b|(kế hoạch|plan) (cho )?(version|v ?\d)|huấn luyện|kaggle|codabench|olpai|fine-?tun|\bepochs?\b|baseline|ablation|submission",
    "cry-research": r"\bpapers?\b|\bsurvey\b|khảo sát|trích dẫn|citation|reviewer|rebuttal|arxiv|literature|bài báo|grill|vặn hỏi|hỏi dồn|\bplans?\b|kế hoạch|đề xuất",
    "cry-report": r"báo cáo|\breports?\b|proposal|\blatex\b|overleaf",
    "cry-visual": r"\bslides?\b|canva|\bsheets?\b|spreadsheet|biểu đồ|\bcharts?\b|poster|dashboard|streamlit|pptx|powerpoint|giao diện",
    "cry-web": r"\bweb ?(site|app|page)s?\b|\b(làm|xây dựng|thiết kế|viết|tạo|sửa|trang) (trang )?web\b|landing page|front-?end|\bui\b|\bux\b|next\.?js|tailwind|giao diện",
    "cry-study": r"gia sư|dạy kèm|buổi dạy|bài dạy|tutoring",
    "cry-subject": r"\bquiz|question bank|ngân hàng câu hỏi|trắc nghiệm|cheat ?sheet|đề thi|ôn thi",
    "cry-hust": r"\btkb\b|thời kho[áa]\s?biểu|thời khóa biểu|xếp lịch|cry[- ]hust",
    "cry-agent": r"subagent|\bagents?\b|song song|chia (việc|agent)|goldfish|mắt mới|bàn giao|hand-?off|\bdrift\b",
    "cry-evolve": r"cập nhật (lại )?(toàn bộ )?skill|learnings|\bđã learning|learning log|ruminate|đào lịch sử|rà (lại )?(toàn bộ )?skill|audit skill",
}
PASTED = re.compile(r"<(pasted_content|ide_selection|ide_opened_file|system-reminder|agent-message|task-notification)\b.*?</\1[^>]*>", re.DOTALL)


def reminder(event: dict) -> str:
    if event.get("hook_event_name") == "SessionStart":
        return START
    prompt = unicodedata.normalize("NFC", PASTED.sub(" ", event.get("prompt", ""))).lower()[:3000]
    if prompt.lstrip().startswith("/"):
        return ""
    skills = [f"cry:{name}" for name, pattern in TOPICS.items() if re.search(pattern, prompt)]
    return f"This prompt may need: {', '.join(skills)}. Load those that fit and are not loaded yet, before starting." if skills else ""


if __name__ == "__main__":
    text = reminder(json.load(sys.stdin))
    if text:
        print(text)
