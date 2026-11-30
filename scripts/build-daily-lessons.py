import csv
import re
from pathlib import Path

ROOT = Path(r"D:\knowledge-base\topics\japanese")


def load_vocab(lvl: str):
    p = ROOT / lvl / "01_Vocabulary" / "Flashcards" / f"jlpt-{lvl.lower()}-full.csv"
    with p.open("r", encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def load_kanji(lvl: str):
    p = ROOT / lvl / "02_Kanji" / f"full-kanji-{lvl.lower()}.md"
    rows = []
    for line in p.read_text(encoding="utf-8").splitlines():
        if line.startswith("| ") and not line.startswith("| STT") and not line.startswith("| :---:"):
            parts = [c.strip() for c in line.strip("|").split("|")]
            if len(parts) >= 6:
                rows.append({
                    "kanji": parts[1].replace("**", "").strip(),
                    "strokes": parts[2],
                    "on": parts[3],
                    "kun": parts[4],
                    "meaning": parts[5],
                })
    return rows


def esc(s: str) -> str:
    return (s or "").replace("|", r"\|").replace("\n", " ").strip()


def distribute(items, n_buckets):
    if n_buckets <= 0:
        return []
    buckets = [[] for _ in range(n_buckets)]
    total = len(items)
    base, rem = divmod(total, n_buckets)
    idx = 0
    for i in range(n_buckets):
        size = base + (1 if i < rem else 0)
        buckets[i] = items[idx:idx + size]
        idx += size
    return buckets


def make_flashcards(vocab_slice, kanji_slice):
    lines = [
        "## 3. Flashcards Tự kiểm tra (Bấm mở để lật đáp án)",
        "",
        "> **Cách học:** Nhìn mặt trước, **nói thành tiếng trong 3–5 giây** rồi mới bấm mở đáp án. Câu nào khựng > 5 giây ghi ngay vào `Error Log`.",
        "",
    ]
    if not vocab_slice and not kanji_slice:
        lines.append("*(Ngày tổng ôn / thi thử — hãy mở Anki ôn toàn bộ thẻ đến hạn và rà lại `11_Error_Log/error-log.md`!)*")
        return "\n".join(lines)

    # 8-12 recognition + production cards from today's vocab
    sample_v = vocab_slice[:10]
    for i, v in enumerate(sample_v, 1):
        expr = esc(v.get("expression", ""))
        read = esc(v.get("reading", ""))
        mean = esc(v.get("meaning", ""))
        if i % 2 == 1:
            lines.append(f"{i}. **Nhật → Nghĩa:** `{expr}`")
            lines.append("<details>")
            lines.append("<summary>Xem cách đọc & nghĩa</summary>")
            lines.append(f"Cách đọc: **{read}** — Nghĩa: **{mean}**")
            lines.append("</details>")
            lines.append("")
        else:
            lines.append(f"{i}. **Nghĩa → Nhật:** *{mean}*")
            lines.append("<details>")
            lines.append("<summary>Xem từ tiếng Nhật</summary>")
            lines.append(f"Tiếng Nhật: **{expr}** (`{read}`)")
            lines.append("</details>")
            lines.append("")

    if kanji_slice:
        lines.append("### Flashcard Kanji hôm nay")
        lines.append("")
        for j, k in enumerate(kanji_slice[:6], 1):
            lines.append(f"{j}. Chữ **{k['kanji']}** ({k['strokes']} nét) có âm On/Kun và nghĩa gì?")
            lines.append("<details>")
            lines.append("<summary>Xem đáp án Kanji</summary>")
            lines.append(f"On: `{k['on'] or '-'}` · Kun: `{k['kun'] or '-'}` · Nghĩa: **{k['meaning']}**")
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

    # Parse schedule bullet items
    # Matches both plain "- [ ] **Ngày 1:** ..." and already-linked "- [ ] **[Ngày 1](./...):** ..."
    pattern = re.compile(r"^- \[ \] \*\*(?:\[)?((?:Ngày|Tuần) [^*\]]+?)(?:\]\([^)]+\))?:\*\*\s*(.+)$")
    raw_lines = sched_text.splitlines()
    entries = []
    for line_idx, line in enumerate(raw_lines):
        m = pattern.match(line)
        if m:
            label = m.group(1).strip()
            desc = m.group(2).strip()
            # Clean existing link if script re-run
            label_clean = re.sub(r"^\[([^\]]+)\]\([^)]+\)$", r"\1", label)
            is_review = bool(re.search(r"Kiểm tra|Tổng ôn|Thi thử|Đề thi thử|Vá điểm yếu|Chốt cổng|Tổng duyệt", label_clean + " " + desc, re.I))
            entries.append({
                "line_idx": line_idx,
                "label": label_clean,
                "desc": desc,
                "is_review": is_review,
            })

    # Distribute vocab & kanji across learning days (or all entries for weekly N3)
    study_indices = [i for i, e in enumerate(entries) if not e["is_review"]]
    if not study_indices or is_weekly:
        study_indices = list(range(len(entries)))

    v_buckets = distribute(vocab, len(study_indices))
    k_buckets = distribute(kanji, len(study_indices))
    v_map = {study_indices[i]: v_buckets[i] for i in range(len(study_indices))}
    k_map = {study_indices[i]: k_buckets[i] for i in range(len(study_indices))}

    # Helper for audio & skill links per level
    level_links = {
        "N5": {
            "audio_note": "Mở bộ MP3 **Irodori Starter** tại `D:\\knowledge-base\\local_oversized\\irodori-audio\\irodori-starter-audio-all.zip` (hoặc Audio Minna I bài tương ứng). Quy trình 30p: Nghe không nhìn chữ (5p) → Xem transcript (5p) → **Repetition** lặp từng câu (10p) → **Shadowing** bám nhịp (5p) → **Retelling** tự kể lại (5p).",
            "grammar": "[25 Mẫu câu N5](../03_Grammar/Sentence_Patterns/mau-cau-n5-thuc-chien.md) · [10 Trợ từ N5](../03_Grammar/Grammar_List/tro-tu-n5.md) · [Kana & Phát âm](../00_Kana_Pronunciation/bang-chu-cai-va-phat-am.md) · [Lượng từ & Số đếm](../01_Vocabulary/Word_List/luong-tu-va-so-dem.md)",
            "speaking": "[6 Hội thoại N5](../07_Speaking/Daily_Conversation/hoi-thoai-n5-6-tinh-huong.md) · [8 Đề Viết N5](../08_Writing/bai-tap-viet-n5.md)",
            "exam": "[25 Câu Tự kiểm tra](../09_Exercises/bai-tap-tu-kiem-tra-n5.md) · [Kho 10 Đề Thi thử N5](../10_Mock_Exams/_index.md)",
            "err": "[Sổ Lỗi Sai N5](../11_Error_Log/error-log.md)",
        },
        "N4": {
            "audio_note": "Mở bộ MP3 **Irodori Elementary 1 & 2** tại `D:\\knowledge-base\\local_oversized\\irodori-audio\\` (hoặc Audio Minna II + *Shadowing: Let's Speak Japanese*). Quy trình 40p: Nghe lấy ý chính (8p) → Kiểm tra transcript (7p) → **Shadowing 15–20p** → **Retelling** kể lại thành tiếng (5p).",
            "grammar": "[28 Mẫu câu N4](../03_Grammar/Sentence_Patterns/mau-cau-n4-thuc-chien.md) · [Bảng Chia 10 Thể](../03_Grammar/Verb_Conjugation/bang-chia-the-dong-tu.md) · [40 Cặp Tự/Tha động từ](../03_Grammar/Verb_Conjugation/tu-dong-tu-vs-tha-dong-tu.md) · [Phân biệt Ngữ pháp](../03_Grammar/Grammar_Comparison/so-sanh-ngu-phap-n4.md)",
            "speaking": "[5 Roleplay N4](../07_Speaking/Roleplay/roleplay-n4-cong-so-va-doi-song.md) · [5 Bài Đọc N4](../05_Reading/doc-hieu-n4-5-doan-van.md) · [8 Đề Viết N4](../08_Writing/bai-tap-viet-n4.md) · [Collocations N4](../01_Vocabulary/Collocations/collocations-n4.md)",
            "exam": "[Kho 10 Đề Thi thử N4](../10_Mock_Exams/_index.md)",
            "err": "[Sổ Lỗi Sai N4](../11_Error_Log/error-log.md)",
        },
        "N3": {
            "audio_note": "Nghe **Podcast *Japanese with Shun*** / *Shinkanzen Master N3 Choukai* kết hợp rà soát [Bẫy Nghe hiểu JLPT](../06_Listening/Transcript/bay-nghe-hieu-jlpt-va-tu-choi-gian-tiep.md) và [Văn nói Rút gọn N3](../03_Grammar/Grammar_Comparison/van-noi-rut-gon-n3.md). Quy trình 50p/ngày: Nghe 1.0x không sub → So transcript bắt tín hiệu đổi ý (`やっぱり・実は`) → Shadowing 20p → Tóm tắt miệng 2 phút.",
            "grammar": "[35 Mẫu Ngữ pháp N3](../03_Grammar/Sentence_Patterns/mau-cau-n3-cot-loi.md) · [Kính ngữ Keigo & IT/BrSE](../03_Grammar/Grammar_List/kinh-ngu-keigo-va-horenso-cong-so.md) · [35 Cặp Kanji Dễ nhầm](../02_Kanji/cap-kanji-de-nham-n5-n3.md)",
            "speaking": "[5 Bài Trình bày Quan điểm](../07_Speaking/Giving_Opinions/trinh-bay-quan-diem-n3.md) · [3 Bài Đọc Trung văn](../05_Reading/doc-hieu-n3-trung-van.md) · [8 Đề Viết N3](../08_Writing/bai-tap-viet-n3.md)",
            "exam": "[Kho 10 Đề Thi thử N3](../10_Mock_Exams/_index.md)",
            "err": "[Sổ Lỗi Sai N3](../11_Error_Log/error-log.md)",
        },
    }[lvl]

    filenames = []
    for idx, e in enumerate(entries, 1):
        slug = f"tuan-{idx+24:02d}.md" if is_weekly else f"buoi-{idx:02d}.md"
        filenames.append(slug)

    for idx, e in enumerate(entries):
        slug = filenames[idx]
        prev_link = f"[← {entries[idx-1]['label']}](./{filenames[idx-1]})" if idx > 0 else "*(Đầu lộ trình)*"
        next_link = f"[{entries[idx+1]['label']} →](./{filenames[idx+1]})" if idx + 1 < len(entries) else "*(Hoàn thành cấp độ!)*"
        v_slice = v_map.get(idx, [])
        k_slice = k_map.get(idx, [])

        # Build Markdown page for this day/week
        desc_sub = e["desc"].replace("(./N4-LICH-HOC-HANG-NGAY.md)", "(../../N4-LICH-HOC-HANG-NGAY.md)").replace("(./N3-LICH-HOC-HANG-NGAY.md)", "(../../N3-LICH-HOC-HANG-NGAY.md)")
        doc = [
            f"# {lvl} — {e['label']}",
            "",
            f"{prev_link} | [Lịch {lvl}](../../{schedule_filename}) | [START-HERE](../../START-HERE.md) | {next_link}",
            "",
            f"> **Mục tiêu trọng tâm:** {desc_sub}",
            "",
            "---",
            "",
            "## 1. Checklist Thực hành 4 Tiếng (Tick từng bước)",
            "",
            "- [ ] **Phiên 1 — 00–20p:** Ôn hết thẻ **Anki** đến hạn (không lật đáp án trước khi tự nhớ).",
            f"- [ ] **Phiên 1 — 20–75p:** Học **{len(v_slice)} từ vựng** + **{len(k_slice)} Kanji** bên dưới (đọc thành tiếng, ghép thành cụm).",
            f"- [ ] **Phiên 1 — 75–120p:** Học ngữ pháp trọng tâm của buổi & làm nhanh bài tập lắp câu ({level_links['grammar']}).",
            "- [ ] **Phiên 2 — 00–45p:** Tự tạo 20 câu mới (Substitution/Transformation) + Đọc thành tiếng 1 đoạn văn.",
            "- [ ] **Phiên 2 — 45–80p:** Luyện Nghe + Repetition / Shadowing theo hướng dẫn Mục 4 bên dưới.",
            f"- [ ] **Phiên 2 — 80–110p:** Nói tự do / Roleplay + Viết 5–10 câu Output chậm ({level_links['speaking']}).",
            f"- [ ] **Phiên 2 — 110–120p:** Ghi toàn bộ lỗi sai hôm nay vào {level_links['err']}.",
            "",
            "---",
            "",
            f"## 2. Từ vựng ({len(v_slice)} từ) & Kanji ({len(k_slice)} chữ) Của Buổi Này",
            "",
        ]

        if v_slice:
            doc.append("### Danh sách Từ vựng")
            doc.append("")
            doc.append("| STT | Từ vựng | Cách đọc (Kana) | Nghĩa (EN) |")
            doc.append("| :---: | :--- | :--- | :--- |")
            for vi, v in enumerate(v_slice, 1):
                doc.append(f"| {vi} | **{esc(v.get('expression',''))}** | `{esc(v.get('reading',''))}` | {esc(v.get('meaning',''))} |")
            doc.append("")
        else:
            doc.append("*(Buổi ôn tập / luyện đề: không nạp từ mới — tập trung xả tồn đọng Anki & rà lại các từ từng sai.)*")
            doc.append("")

        if k_slice:
            doc.append("### Danh sách Kanji")
            doc.append("")
            doc.append("| Kanji | Nét | Âm On | Âm Kun | Nghĩa |")
            doc.append("| :---: | :---: | :--- | :--- | :--- |")
            for k in k_slice:
                doc.append(f"| **{k['kanji']}** | {k['strokes']} | `{k['on'] or '-'}` | `{k['kun'] or '-'}` | {k['meaning']} |")
            doc.append("")

        doc.append("---")
        doc.append("")
        doc.append(make_flashcards(v_slice, k_slice))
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
        doc.append("---")
        doc.append("")
        doc.append(f"{prev_link} | [Lịch {lvl}](../../{schedule_filename}) | {next_link}")
        doc.append("")

        (out_dir / slug).write_text("\n".join(doc), encoding="utf-8")

        # Update line in schedule with clickable link!
        rel_link = f"./{lvl}/Daily_Lessons/{slug}"
        raw_lines[e["line_idx"]] = f"- [ ] **[{e['label']}]({rel_link}):** {e['desc']}"

    # Create _index.md in Daily_Lessons/ (required by our >= 5 files rule!)
    idx_lines = [
        f"# Mục lục Các Buổi Học Chi tiết — JLPT {lvl} ({len(entries)} buổi)",
        "",
        f"[← Về Lịch {lvl}](../../{schedule_filename}) · [START-HERE](../../START-HERE.md)",
        "",
        "| Buổi / Ngày | Trọng tâm | Từ mới | Kanji mới |",
        "| :--- | :--- | :---: | :---: |",
    ]
    for idx, e in enumerate(entries):
        slug = filenames[idx]
        desc_sub = e["desc"].replace("(./N4-LICH-HOC-HANG-NGAY.md)", "(../../N4-LICH-HOC-HANG-NGAY.md)").replace("(./N3-LICH-HOC-HANG-NGAY.md)", "(../../N3-LICH-HOC-HANG-NGAY.md)")
        idx_lines.append(f"| [**{e['label']}**](./{slug}) | {esc(desc_sub)} | {len(v_map.get(idx, []))} | {len(k_map.get(idx, []))} |")
    (out_dir / "_index.md").write_text("\n".join(idx_lines) + "\n", encoding="utf-8")

    # Write updated schedule file with clickable links
    sched_path.write_text("\n".join(raw_lines) + "\n", encoding="utf-8")
    return len(entries), sum(len(x) for x in v_map.values()), sum(len(x) for x in k_map.values())


if __name__ == "__main__":
    n5 = build_level_days("N5", "N5-LICH-HOC-HANG-NGAY.md", is_weekly=False)
    n4 = build_level_days("N4", "N4-LICH-HOC-HANG-NGAY.md", is_weekly=False)
    n3 = build_level_days("N3", "N3-LICH-HOC-HANG-NGAY.md", is_weekly=True)
    print(f"N5: {n5[0]} pages ({n5[1]} vocab, {n5[2]} kanji)")
    print(f"N4: {n4[0]} pages ({n4[1]} vocab, {n4[2]} kanji)")
    print(f"N3: {n3[0]} pages ({n3[1]} vocab, {n3[2]} kanji)")
