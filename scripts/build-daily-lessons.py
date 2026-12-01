import csv
import random
import re
from pathlib import Path

ROOT = Path(r"D:\knowledge-base\topics\japanese")

# Handcrafted textbook-grade lessons that must NEVER be overwritten!
PROTECTED_FILES = (
    {("N5", f"buoi-{i:02d}.md") for i in range(1, 67)}
    | {("N4", f"buoi-{i:02d}.md") for i in range(1, 60)}
    | {("N3", f"tuan-{i:02d}.md") for i in range(25, 53)}
)

# Real words studied in handcrafted N5 Days 1-12 for Day 13 Spaced Review
N5_HANDCRAFTED_REVIEW = [
    {"expression": "私", "reading": "わたし", "han_viet": "TƯ", "meaning_vi": "tôi"},
    {"expression": "学生", "reading": "がくせい", "han_viet": "HỌC SINH", "meaning_vi": "học sinh, sinh viên"},
    {"expression": "会社員", "reading": "かいしゃいん", "han_viet": "HỘI XÃ VIÊN", "meaning_vi": "nhân viên công ty"},
    {"expression": "辞書", "reading": "じしょ", "han_viet": "TỪ THƯ", "meaning_vi": "từ điển"},
    {"expression": "教室", "reading": "きょうしつ", "han_viet": "GIÁO THẤT", "meaning_vi": "phòng học"},
    {"expression": "食堂", "reading": "しょくどう", "han_viet": "THỰC ĐƯỜNG", "meaning_vi": "nhà ăn, căng-tin"},
    {"expression": "会議室", "reading": "かいぎしつ", "han_viet": "HỘI NGHỊ THẤT", "meaning_vi": "phòng họp"},
    {"expression": "事務所", "reading": "じむしょ", "han_viet": "SỰ VỤ SỞ", "meaning_vi": "văn phòng"},
]


def load_vocab(lvl: str):
    p = ROOT / lvl / "01_Vocabulary" / "Flashcards" / f"jlpt-{lvl.lower()}-full.csv"
    with p.open("r", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        if not r.get("meaning_vi"):
            r["meaning_vi"] = r.get("meaning", "")
        if not r.get("han_viet"):
            r["han_viet"] = "-"
    return rows


def load_kanji(lvl: str):
    p = ROOT / lvl / "02_Kanji" / f"full-kanji-{lvl.lower()}.md"
    rows = []
    for line in p.read_text(encoding="utf-8").splitlines():
        if line.startswith("| ") and not line.startswith("| STT") and not line.startswith("| :---:"):
            parts = [c.strip() for c in line.strip("|").split("|")]
            if len(parts) >= 8:
                rows.append({
                    "kanji": parts[1].replace("**", "").strip(),
                    "han_viet": parts[2].replace("**", "").strip(),
                    "strokes": parts[3],
                    "on": parts[4].strip("` "),
                    "kun": parts[5].strip("` "),
                    "meaning_vi": parts[6],
                })
            elif len(parts) >= 6:
                rows.append({
                    "kanji": parts[1].replace("**", "").strip(),
                    "han_viet": "-",
                    "strokes": parts[2],
                    "on": parts[3].strip("` "),
                    "kun": parts[4].strip("` "),
                    "meaning_vi": parts[5],
                })
    return rows


def load_grammar_sections(lvl: str):
    names = {
        "N5": "mau-cau-n5-thuc-chien.md",
        "N4": "mau-cau-n4-thuc-chien.md",
        "N3": "mau-cau-n3-cot-loi.md",
    }
    p = ROOT / lvl / "03_Grammar" / "Sentence_Patterns" / names[lvl]
    if not p.exists():
        return []
    text = p.read_text(encoding="utf-8")
    blocks = re.split(r"(?m)^(?=###\s+)", text)
    sections = []
    for b in blocks:
        b = b.strip()
        if b.startswith("### "):
            blines = [ln for ln in b.splitlines() if ln.strip() and ln.strip() != "---"][:10]
            header = blines[0]
            # Extract lesson numbers mentioned in header e.g. (Bài 4), (Bài 5 & 7)
            lessons = [int(n) for n in re.findall(r"Bài\s*(\d+)", header)]
            sections.append({
                "text": "\n".join(blines),
                "header": header.lower(),
                "lessons": lessons,
            })
    return sections


def esc(s: str) -> str:
    return (s or "").replace("|", r"\|").replace("\n", " ").strip()


def distribute_interleaved(items, n_buckets, seed: int):
    """Distribute items evenly with deterministic shuffle to avoid alphabetical homophone clusters."""
    if n_buckets <= 0:
        return []
    pool = list(items)
    rng = random.Random(seed)
    rng.shuffle(pool)
    buckets = [[] for _ in range(n_buckets)]
    total = len(pool)
    base, rem = divmod(total, n_buckets)
    idx = 0
    for i in range(n_buckets):
        size = base + (1 if i < rem else 0)
        buckets[i] = pool[idx:idx + size]
        idx += size
    return buckets


N4_LESSON_TO_GRAMMAR = {
    26: [0],          # ～んです
    27: [1],          # Thể khả năng
    28: [2, 3],       # ～ながら, ～し、～し
    29: [6],          # ～てしまう
    30: [4, 5],       # ～てある, ～ておく
    31: [7, 8],       # ～(よ)うと思っている, ～つもりだ
    32: [9, 10],      # ～たほうがいい, ～かもしれない
    33: [26],         # Mệnh lệnh / Cấm chỉ / giải thích tình huống
    34: [16],         # ～ように / とおりに
    35: [11, 14],     # ～ば, ～なら
    36: [17, 18],     # ～ようになる, ～ようにする
    37: [19],         # Thể bị động: V-られる
    38: [12],         # Danh từ hóa / điều kiện
    39: [21],         # ～ので
    40: [13],         # Câu hỏi lồng / điều kiện ～と
    41: [27],         # Cho nhận kính ngữ
    42: [15],         # ～ために
    43: [23],         # ～そうだ (Trông có vẻ)
    44: [16],         # ～すぎる / ～やすい
    45: [22],         # ～のに
    46: [26],         # ～ところだ / ～ばかりだ
    47: [24, 25],     # ～そうだ (Nghe nói), ～ようだ / ～みたいだ
    48: [20],         # Thể sai khiến: V-させる
    49: [27],         # Tôn kính ngữ
    50: [27],         # Khiêm nhường ngữ
}


def match_grammar_for_day(lvl: str, desc: str, grammar_blocks, pos: int, total_study: int):
    if not grammar_blocks:
        return ""
    # 1. Exact N4 Minna II lesson mapping
    day_lessons = [int(n) for n in re.findall(r"Bài\s*(\d+)", desc)]
    if lvl == "N4" and day_lessons:
        picked = []
        for l in day_lessons:
            for g_i in N4_LESSON_TO_GRAMMAR.get(l, []):
                if g_i < len(grammar_blocks) and grammar_blocks[g_i]["text"] not in picked:
                    picked.append(grammar_blocks[g_i]["text"])
        if picked:
            return "\n\n".join(picked[:2])

    # 2. Exact N5 Minna I lesson number match
    if day_lessons:
        matched = [g["text"] for g in grammar_blocks if any(l in g["lessons"] for l in day_lessons)]
        if matched:
            return "\n\n".join(matched[:2])

    # 3. Keyword match
    d_low = desc.lower()
    keywords = ["bị động", "sai khiến", "kính ngữ", "keigo", "điều kiện", "khả năng", "ý định", "rút gọn", "て", "ない", "た"]
    for kw in keywords:
        if kw in d_low:
            matched = [g["text"] for g in grammar_blocks if kw in g["header"]]
            if matched:
                return matched[0]

    # 4. Fallback proportional mapping
    g_idx = min(len(grammar_blocks) - 1, (pos * len(grammar_blocks)) // max(1, total_study))
    return grammar_blocks[g_idx]["text"]


def make_flashcards(vocab_slice, kanji_slice, review_n1, review_n3):
    lines = [
        "## 3. Flashcards Tự kiểm tra (Bấm mở để lật đáp án)",
        "",
        "> **Cách học:** Nhìn mặt trước, **nói thành tiếng trong 3–5 giây** rồi mới bấm mở đáp án. Câu nào khựng > 5 giây ghi ngay vào `Error Log`.",
        "",
    ]

    if review_n1 or review_n3:
        lines.append("### Ôn nhanh Spaced Review (Từ cũ Buổi N-1 & N-3)")
        lines.append("")
        review_items = (review_n1[:4] if review_n1 else []) + (review_n3[:4] if review_n3 else [])
        for ri, v in enumerate(review_items, 1):
            expr = esc(v.get("expression", ""))
            read = esc(v.get("reading", ""))
            hv = esc(v.get("han_viet", "-"))
            mean = esc(v.get("meaning_vi", v.get("meaning", "")))
            hv_str = f" · Hán–Việt: **{hv}**" if hv and hv != "-" else ""
            lines.append(f"{ri}. **Ôn lại:** `{expr}`")
            lines.append("<details>")
            lines.append("<summary>Xem cách đọc & nghĩa</summary>")
            lines.append(f"Cách đọc: **{read}**{hv_str} — Nghĩa: **{mean}**")
            lines.append("</details>")
            lines.append("")

    if not vocab_slice and not kanji_slice:
        lines.append("*(Ngày tổng ôn / thi thử — hãy mở Anki ôn toàn bộ thẻ đến hạn và rà lại `11_Error_Log/error-log.md`!)*")
        return "\n".join(lines)

    lines.append("### Flashcard Từ mới buổi này")
    lines.append("")
    for i, v in enumerate(vocab_slice[:10], 1):
        expr = esc(v.get("expression", ""))
        read = esc(v.get("reading", ""))
        hv = esc(v.get("han_viet", "-"))
        mean = esc(v.get("meaning_vi", v.get("meaning", "")))
        hv_str = f" · Hán–Việt: **{hv}**" if hv and hv != "-" else ""
        if i % 2 == 1:
            lines.append(f"{i}. **Nhật → Việt:** `{expr}`")
            lines.append("<details>")
            lines.append("<summary>Xem cách đọc & nghĩa</summary>")
            lines.append(f"Cách đọc: **{read}**{hv_str} — Nghĩa: **{mean}**")
            lines.append("</details>")
            lines.append("")
        else:
            lines.append(f"{i}. **Việt → Nhật:** *{mean}*")
            lines.append("<details>")
            lines.append("<summary>Xem từ tiếng Nhật</summary>")
            lines.append(f"Tiếng Nhật: **{expr}** (`{read}`){hv_str}")
            lines.append("</details>")
            lines.append("")

    if kanji_slice:
        lines.append("### Flashcard Kanji buổi này")
        lines.append("")
        for j, k in enumerate(kanji_slice[:6], 1):
            lines.append(f"{j}. Chữ **{k['kanji']}** ({k['strokes']} nét) có âm Hán–Việt, On/Kun và nghĩa gì?")
            lines.append("<details>")
            lines.append("<summary>Xem đáp án Kanji</summary>")
            lines.append(f"Hán–Việt: **{k['han_viet']}** · On: `{k['on'] or '-'}` · Kun: `{k['kun'] or '-'}` · Nghĩa: **{k['meaning_vi']}**")
            lines.append("</details>")
            lines.append("")

    return "\n".join(lines)


def build_level_days(lvl: str, schedule_filename: str, is_weekly: bool = False):
    sched_path = ROOT / schedule_filename
    sched_text = sched_path.read_text(encoding="utf-8")
    out_dir = ROOT / lvl / "Daily_Lessons"
    out_dir.mkdir(parents=True, exist_ok=True)

    vocab = load_vocab(lvl)
    kanji = load_kanji(lvl)
    grammar_blocks = load_grammar_sections(lvl)

    pattern = re.compile(r"^- \[ \] \*\*(?:\[)?((?:Ngày|Tuần) [^*\]]+?)(?:\]\([^)]+\))?:\*\*\s*(.+)$")
    raw_lines = sched_text.splitlines()
    entries = []
    for line_idx, line in enumerate(raw_lines):
        m = pattern.match(line)
        if m:
            label_clean = m.group(1).strip()
            desc = m.group(2).strip()
            is_review = bool(re.search(r"Kiểm tra|Tổng ôn|Thi thử|Đề thi thử|Vá điểm yếu|Chốt cổng|Tổng duyệt", label_clean + " " + desc, re.I))
            entries.append({
                "line_idx": line_idx,
                "label": label_clean,
                "desc": desc,
                "is_review": is_review,
            })

    study_indices = [i for i, e in enumerate(entries) if not e["is_review"]]
    if not study_indices:
        study_indices = list(range(len(entries)))

    # 1. Match explicitly mentioned Kanji in day descriptions FIRST, then distribute remainder
    kanji_lookup = {k["kanji"]: k for k in kanji}
    used_kanji = set()
    k_map = {i: [] for i in range(len(entries))}
    for i in study_indices:
        mentioned = re.findall(r"[\u4e00-\u9fff]", entries[i]["desc"])
        for ch in mentioned:
            if ch in kanji_lookup and ch not in used_kanji:
                k_map[i].append(kanji_lookup[ch])
                used_kanji.add(ch)

    remaining_kanji = [k for k in kanji if k["kanji"] not in used_kanji]
    need_kanji_days = [i for i in study_indices if len(k_map[i]) < (2 if not is_weekly else 13)]
    if not need_kanji_days:
        need_kanji_days = study_indices
    rem_buckets = distribute_interleaved(remaining_kanji, len(need_kanji_days), seed=42)
    for i, bucket in zip(need_kanji_days, rem_buckets):
        k_map[i].extend(bucket)

    # 2. Match vocab containing the day's target Kanji FIRST, then interleave remainder (no alphabetical clustering!)
    used_vocab_idx = set()
    v_map = {i: [] for i in range(len(entries))}
    target_per_day = max(1, len(vocab) // max(1, len(study_indices)))

    for i in study_indices:
        day_kanjis = {k["kanji"] for k in k_map[i]}
        if not day_kanjis:
            continue
        for v_idx, v in enumerate(vocab):
            if v_idx in used_vocab_idx:
                continue
            if any(ch in v.get("expression", "") for ch in day_kanjis):
                v_map[i].append(v)
                used_vocab_idx.add(v_idx)
                if len(v_map[i]) >= max(4, target_per_day // 2):
                    break

    remaining_vocab = [v for v_idx, v in enumerate(vocab) if v_idx not in used_vocab_idx]
    rem_v_buckets = distribute_interleaved(remaining_vocab, len(study_indices), seed=101 + len(lvl))
    for i, bucket in zip(study_indices, rem_v_buckets):
        v_map[i].extend(bucket)

    # 3. Match grammar blocks accurately by lesson number / topic keyword
    g_map = {}
    for pos, day_idx in enumerate(study_indices):
        g_map[day_idx] = match_grammar_for_day(lvl, entries[day_idx]["desc"], grammar_blocks, pos, len(study_indices))

    level_links = {
        "N5": {
            "audio_note": "Nghe MP3 **Irodori Starter** (đồng bộ từ `local_oversized/irodori-audio/` lên Google Drive/điện thoại) hoặc Audio MP3 trong [Kho 10 Đề Thi thử N5](../10_Mock_Exams/_index.md). Quy trình 30p: Nghe không nhìn chữ (5p) → Xem transcript (5p) → **Repetition** (10p) → **Shadowing** (5p) → **Retelling** (5p).",
            "grammar": "[25 Mẫu câu N5](../03_Grammar/Sentence_Patterns/mau-cau-n5-thuc-chien.md) · [10 Trợ từ N5](../03_Grammar/Grammar_List/tro-tu-n5.md) · [Kana & Trọng âm](../00_Kana_Pronunciation/bang-chu-cai-va-phat-am.md) · [Lượng từ & Số đếm](../01_Vocabulary/Word_List/luong-tu-va-so-dem.md)",
            "speaking": "[6 Hội thoại N5](../07_Speaking/Daily_Conversation/hoi-thoai-n5-6-tinh-huong.md) · [8 Đề Viết N5](../08_Writing/bai-tap-viet-n5.md)",
            "exam": "[25 Câu Tự kiểm tra](../09_Exercises/bai-tap-tu-kiem-tra-n5.md) · [Kho 10 Đề Thi thử N5 (Có Audio MP3)](../10_Mock_Exams/_index.md)",
            "err": "[Sổ Lỗi Sai N5](../11_Error_Log/error-log.md)",
        },
        "N4": {
            "audio_note": "Nghe MP3 **Irodori Elementary 1 & 2** hoặc Audio MP3 có sẵn trong [Kho 10 Đề Thi thử N4](../10_Mock_Exams/_index.md). Quy trình 40p: Nghe lấy ý chính (8p) → Kiểm tra transcript (7p) → **Shadowing 15–20p** → **Retelling** kể lại thành tiếng (5p).",
            "grammar": "[28 Mẫu câu N4](../03_Grammar/Sentence_Patterns/mau-cau-n4-thuc-chien.md) · [Bảng Chia 10 Thể](../03_Grammar/Verb_Conjugation/bang-chia-the-dong-tu.md) · [40 Cặp Tự/Tha động từ](../03_Grammar/Verb_Conjugation/tu-dong-tu-vs-tha-dong-tu.md) · [Phân biệt Ngữ pháp](../03_Grammar/Grammar_Comparison/so-sanh-ngu-phap-n4.md)",
            "speaking": "[5 Roleplay N4](../07_Speaking/Roleplay/roleplay-n4-cong-so-va-doi-song.md) · [5 Bài Đọc N4](../05_Reading/doc-hieu-n4-5-doan-van.md) · [8 Đề Viết N4](../08_Writing/bai-tap-viet-n4.md) · [Collocations N4](../01_Vocabulary/Collocations/collocations-n4.md)",
            "exam": "[Kho 10 Đề Thi thử N4 (Có Audio MP3)](../10_Mock_Exams/_index.md)",
            "err": "[Sổ Lỗi Sai N4](../11_Error_Log/error-log.md)",
        },
        "N3": {
            "audio_note": "Nghe **Podcast *Japanese with Shun*** / Audio MP3 trong [Kho 10 Đề Thi thử N3](../10_Mock_Exams/_index.md) kết hợp rà soát [Bẫy Nghe hiểu JLPT](../06_Listening/Transcript/bay-nghe-hieu-jlpt-va-tu-choi-gian-tiep.md) và [Văn nói Rút gọn N3](../03_Grammar/Grammar_Comparison/van-noi-rut-gon-n3.md). Quy trình 50p/ngày: Nghe 1.0x không sub → So transcript bắt tín hiệu đổi ý (`やっぱり・実は`) → Shadowing 20p → Tóm tắt miệng 2 phút.",
            "grammar": "[35 Mẫu Ngữ pháp N3](../03_Grammar/Sentence_Patterns/mau-cau-n3-cot-loi.md) · [Kính ngữ Keigo & IT/BrSE](../03_Grammar/Grammar_List/kinh-ngu-keigo-va-horenso-cong-so.md) · [35 Cặp Kanji Dễ nhầm](../02_Kanji/cap-kanji-de-nham-n5-n3.md)",
            "speaking": "[5 Bài Trình bày Quan điểm](../07_Speaking/Giving_Opinions/trinh-bay-quan-diem-n3.md) · [3 Bài Đọc Trung văn](../05_Reading/doc-hieu-n3-trung-van.md) · [8 Đề Viết N3](../08_Writing/bai-tap-viet-n3.md)",
            "exam": "[Kho 10 Đề Thi thử N3 (Có Audio MP3)](../10_Mock_Exams/_index.md)",
            "err": "[Sổ Lỗi Sai N3](../11_Error_Log/error-log.md)",
        },
    }[lvl]

    filenames = [f"tuan-{idx+24:02d}.md" if is_weekly else f"buoi-{idx:02d}.md" for idx in range(1, len(entries) + 1)]
    written = 0
    skipped = 0

    for idx, e in enumerate(entries):
        slug = filenames[idx]
        if (lvl, slug) in PROTECTED_FILES:
            skipped += 1
            continue

        prev_link = f"[← {entries[idx-1]['label']}](./{filenames[idx-1]})" if idx > 0 else "*(Đầu lộ trình)*"
        next_link = f"[{entries[idx+1]['label']} →](./{filenames[idx+1]})" if idx + 1 < len(entries) else "*(Hoàn thành cấp độ!)*"
        v_slice = v_map.get(idx, [])
        k_slice = k_map.get(idx, [])

        # Fix Day 13 N5 Spaced Review so it only reviews words actually studied in handcrafted Days 1-12!
        if lvl == "N5" and idx == 12:
            review_n1 = N5_HANDCRAFTED_REVIEW[:4]
            review_n3 = N5_HANDCRAFTED_REVIEW[4:8]
        else:
            review_n1 = v_map.get(idx - 1, []) if idx >= 1 else []
            review_n3 = v_map.get(idx - 3, []) if idx >= 3 else []

        inline_grammar = g_map.get(idx, "")
        desc_sub = (
            e["desc"]
            .replace("(./N4-LICH-HOC-HANG-NGAY.md)", "(../../N4-LICH-HOC-HANG-NGAY.md)")
            .replace("(./N3-LICH-HOC-HANG-NGAY.md)", "(../../N3-LICH-HOC-HANG-NGAY.md)")
        )

        # Realistic checklist for daily vs weekly (N3)
        if is_weekly:
            per_day_v = max(1, round(len(v_slice) / 6))
            per_day_k = max(1, round(len(k_slice) / 6))
            checklist_lines = [
                "## 1. Checklist Thực hành 6 Ngày Trong Tuần (4 tiếng/ngày — Chủ Nhật nghỉ/ôn nhẹ)",
                "",
                "- [ ] **Phiên 1 — 00–20p/ngày:** Ôn hết thẻ **Anki** đến hạn + làm mục **Spaced Review** bên dưới.",
                f"- [ ] **Phiên 1 — 20–75p/ngày:** Học đúng **1 ngày (~{per_day_v} từ + {per_day_k} Kanji)** theo bảng chia sẵn Thứ 2 → Thứ 7 bên dưới *(tổng tuần: {len(v_slice)} từ · {len(k_slice)} Kanji)*.",
                f"- [ ] **Phiên 1 — 75–120p/ngày:** Học ngữ pháp trọng tâm ở Mục 2.3 & mở rộng tại {level_links['grammar']}.",
                "- [ ] **Phiên 2 — 00–45p/ngày:** Tự đặt 15 câu ứng dụng + Đọc 1 bài *NHK News Web Easy* (kể lại miệng).",
                "- [ ] **Phiên 2 — 45–80p/ngày:** Luyện Nghe + Shadowing theo hướng dẫn Mục 4.",
                f"- [ ] **Phiên 2 — 80–110p/ngày:** Luyện Nói trình bày quan điểm / Viết 8–10 câu ({level_links['speaking']}).",
                f"- [ ] **Phiên 2 — 110–120p/ngày:** Ghi lỗi sai vào {level_links['err']} & nhờ AI chấm lỗi bằng Prompt ở Mục 5.",
            ]
        else:
            checklist_lines = [
                "## 1. Checklist Thực hành 4 Tiếng (Tick từng bước)",
                "",
                "- [ ] **Phiên 1 — 00–20p:** Ôn hết thẻ **Anki** đến hạn + làm nhanh mục **Spaced Review** bên dưới.",
                f"- [ ] **Phiên 1 — 20–75p:** Học **{len(v_slice)} từ vựng** + **{len(k_slice)} Kanji** bên dưới (đọc Hán–Việt trước, đọc thành tiếng, ghép thành cụm).",
                f"- [ ] **Phiên 1 — 75–120p:** Học ngữ pháp trọng tâm nhúng sẵn ở Mục 2.3 & mở rộng tại {level_links['grammar']}.",
                "- [ ] **Phiên 2 — 00–45p:** Tự tạo 15–20 câu mới (Substitution/Transformation) + Đọc thành tiếng 1 đoạn văn.",
                "- [ ] **Phiên 2 — 45–80p:** Luyện Nghe + Repetition / Shadowing theo hướng dẫn Mục 4 bên dưới.",
                f"- [ ] **Phiên 2 — 80–110p:** Nói tự do / Roleplay + Viết 5–10 câu Output chậm ({level_links['speaking']}).",
                f"- [ ] **Phiên 2 — 110–120p:** Ghi toàn bộ lỗi sai hôm nay vào {level_links['err']} & kiểm tra bằng Prompt AI ở Mục 5.",
            ]

        doc = [
            f"# {lvl} — {e['label']}",
            "",
            f"{prev_link} | [Lịch {lvl}](../../{schedule_filename}) | [START-HERE](../../START-HERE.md) | {next_link}",
            "",
            f"> **Mục tiêu trọng tâm:** {desc_sub}",
            "",
            "---",
            "",
            *checklist_lines,
            "",
            "---",
            "",
            f"## 2. Kiến thức Trọng tâm ({len(v_slice)} từ · {len(k_slice)} Kanji)",
            "",
        ]

        if v_slice:
            if is_weekly and len(v_slice) > 20:
                doc.append("### 2.1. Danh sách Từ vựng (Chia sẵn 6 ngày Thứ 2 → Thứ 7, chống quá tải)")
                doc.append("")
                day_names = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"]
                chunk_sz = (len(v_slice) + 5) // 6
                stt = 1
                for d_idx, d_name in enumerate(day_names):
                    sub = v_slice[d_idx * chunk_sz:(d_idx + 1) * chunk_sz]
                    if not sub:
                        continue
                    doc.append(f"#### {d_name} ({len(sub)} từ)")
                    doc.append("")
                    doc.append("| STT | Từ vựng | Cách đọc | Hán–Việt | Nghĩa Tiếng Việt |")
                    doc.append("| :---: | :--- | :--- | :--- | :--- |")
                    for v in sub:
                        doc.append(
                            f"| {stt} | **{esc(v.get('expression',''))}** | `{esc(v.get('reading',''))}` | {esc(v.get('han_viet','-'))} | {esc(v.get('meaning_vi',''))} |"
                        )
                        stt += 1
                    doc.append("")
            else:
                doc.append("### 2.1. Danh sách Từ vựng (Đã Việt hóa + Hán–Việt)")
                doc.append("")
                doc.append("| STT | Từ vựng | Cách đọc | Hán–Việt | Nghĩa Tiếng Việt |")
                doc.append("| :---: | :--- | :--- | :--- | :--- |")
                for vi, v in enumerate(v_slice, 1):
                    doc.append(
                        f"| {vi} | **{esc(v.get('expression',''))}** | `{esc(v.get('reading',''))}` | {esc(v.get('han_viet','-'))} | {esc(v.get('meaning_vi',''))} |"
                    )
                doc.append("")
        else:
            doc.append("*(Buổi ôn tập / luyện đề: không nạp từ mới — tập trung xả tồn đọng Anki & rà lại các từ từng sai.)*")
            doc.append("")

        if k_slice:
            doc.append("### 2.2. Danh sách Kanji (Hán–Việt + Âm On/Kun)")
            doc.append("")
            doc.append("| Kanji | Hán–Việt | Nét | Âm On | Âm Kun | Nghĩa Tiếng Việt |")
            doc.append("| :---: | :--- | :---: | :--- | :--- | :--- |")
            for k in k_slice:
                doc.append(
                    f"| **{k['kanji']}** | **{k['han_viet']}** | {k['strokes']} | `{k['on'] or '-'}` | `{k['kun'] or '-'}` | {esc(k['meaning_vi'])} |"
                )
            doc.append("")

        if inline_grammar:
            doc.append("### 2.3. Mẫu Ngữ pháp Nhúng trực tiếp (Khớp mục tiêu buổi học)")
            doc.append("")
            doc.append(inline_grammar)
            doc.append("")

        doc.append("---")
        doc.append("")
        doc.append(make_flashcards(v_slice, k_slice, review_n1, review_n3))
        doc.append("---")
        doc.append("")
        doc.append("## 4. Hướng dẫn Nghe hiểu, Shadowing & Luyện tập Bổ trợ")
        doc.append("")
        doc.append(f"- **Luyện Nghe & Shadowing:** {level_links['audio_note']}")
        doc.append(f"- **Tài liệu Ngữ pháp:** {level_links['grammar']}")
        doc.append(f"- **Tài liệu Nói, Đọc & Viết:** {level_links['speaking']}")
        doc.append(f"- **Kiểm tra & Đề thi thử:** {level_links['exam']}")
        doc.append(f"- **Nhật ký lỗi sai:** {level_links['err']}")
        doc.append("")
        doc.append("## 5. Prompt AI Chấm bài & Sửa lỗi (Thay giáo viên kèm riêng)")
        doc.append("")
        doc.append("<details>")
        doc.append("<summary>🤖 Bấm mở để copy Prompt chấm câu viết / bài nói hôm nay</summary>")
        doc.append("")
        doc.append("```text")
        doc.append(f"Bạn là giáo viên tiếng Nhật JLPT {lvl}. Hôm nay mình học mục tiêu: {e['label']}.")
        doc.append("Hãy kiểm tra 5-10 câu tiếng Nhật mình tự đặt dưới đây:")
        doc.append("1. Chỉ ra lỗi sai trợ từ, chia thể động từ, hoặc cách dùng từ chưa tự nhiên.")
        doc.append("2. Viết lại câu chuẩn tự nhiên như người Nhật hay nói (kèm cách đọc Hiragana).")
        doc.append("3. Cho mình 3 câu hỏi phản xạ ngắn bằng tiếng Nhật để mình tập trả lời tiếp.")
        doc.append("[Dán các câu bạn vừa viết vào đây]")
        doc.append("```")
        doc.append("</details>")
        doc.append("")
        doc.append("---")
        doc.append("")
        doc.append(f"{prev_link} | [Lịch {lvl}](../../{schedule_filename}) | [START-HERE](../../START-HERE.md) | {next_link}")
        doc.append("")

        (out_dir / slug).write_text("\n".join(doc), encoding="utf-8")
        written += 1

    print(f"{lvl}: updated {written} lessons (preserved {skipped} handcrafted lessons)")


if __name__ == "__main__":
    build_level_days("N5", "N5-LICH-HOC-HANG-NGAY.md", is_weekly=False)
    build_level_days("N4", "N4-LICH-HOC-HANG-NGAY.md", is_weekly=False)
    build_level_days("N3", "N3-LICH-HOC-HANG-NGAY.md", is_weekly=True)
