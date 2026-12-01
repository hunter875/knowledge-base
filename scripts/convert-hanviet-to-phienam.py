import csv
import re
from pathlib import Path

ROOT = Path(r"D:\knowledge-base\topics\japanese")

# Normalize Katakana to Hiragana for unified phonetic conversion (keep ー as long-vowel marker)
def kata_to_hira(s: str) -> str:
    out = []
    for ch in s:
        code = ord(ch)
        if 0x30A1 <= code <= 0x30F6:
            out.append(chr(code - 0x60))
        else:
            out.append(ch)
    return "".join(out)

# Multi-char combinations first (2-char)
COMBO_MAP = {
    "きゃ": "kia", "きゅ": "kiư", "きょ": "kiô",
    "ぎゃ": "gia", "ぎゅ": "giư", "ぎょ": "giô",
    "しゃ": "sha", "しゅ": "shư", "しょ": "shô", "しぇ": "shê",
    "じゃ": "ja",  "じゅ": "jư",  "じょ": "jô",  "じぇ": "jê",
    "ちゃ": "cha", "ちゅ": "chư", "ちょ": "chô", "ちぇ": "chê",
    "ぢゃ": "ja",  "ぢゅ": "jư",  "ぢょ": "jô",
    "にゃ": "nia", "にゅ": "niư", "にょ": "niô",
    "ひゃ": "hia", "ひゅ": "hiư", "ひょ": "hiô",
    "びゃ": "bia", "びゅ": "biư", "びょ": "biô",
    "ぴゃ": "pia", "ぴゅ": "piư", "ぴょ": "piô",
    "みゃ": "mia", "みゅ": "miư", "みょ": "miô",
    "りゃ": "ria", "りゅ": "riư", "りょ": "riô",
    # Katakana-origin extended sounds (already converted to hiragana)
    "ふぁ": "pha", "ふぃ": "phi", "ふぇ": "phê", "ふぉ": "phô",
    "てぃ": "ti",  "でぃ": "đi",  "とぅ": "tu",  "どぅ": "đu",
    "うぃ": "wi",  "うぇ": "wê",  "うぉ": "wô",
    "つぁ": "tsa", "つぃ": "tsi", "つぇ": "tsê", "つぉ": "tsô",
    "ゔぁ": "va",  "ゔぃ": "vi",  "ゔぇ": "vê",  "ゔぉ": "vô",
    "くぁ": "kwa", "くぃ": "kwi", "くぇ": "kwê", "くぉ": "kwô",
}

SINGLE_MAP = {
    "あ": "a",  "い": "i",  "う": "ư",  "え": "ê",  "お": "ô",
    "か": "ka", "き": "ki", "く": "kư", "け": "kê", "こ": "kô",
    "が": "ga", "ぎ": "gi", "ぐ": "gư", "げ": "gê", "ご": "gô",
    "さ": "sa", "し": "shi","す": "sư", "せ": "sê", "そ": "sô",
    "ざ": "za", "じ": "ji", "ず": "zư", "ぜ": "zê", "ぞ": "zô",
    "た": "ta", "ち": "chi","つ": "tsư","て": "tê", "と": "tô",
    "だ": "da", "ぢ": "ji", "づ": "zư", "で": "dê", "ど": "dô",
    "な": "na", "に": "ni", "ぬ": "nư", "ね": "nê", "の": "nô",
    "は": "ha", "ひ": "hi", "ふ": "phư","へ": "hê", "ほ": "hô",
    "ば": "ba", "び": "bi", "ぶ": "bư", "べ": "bê", "ぼ": "bô",
    "ぱ": "pa", "ぴ": "pi", "ぷ": "pư", "ぺ": "pê", "ぽ": "pô",
    "ま": "ma", "み": "mi", "む": "mư", "め": "mê", "も": "mô",
    "や": "ya", "ゆ": "yư", "よ": "yô",
    "ら": "ra", "り": "ri", "る": "rư", "れ": "rê", "ろ": "rô",
    "わ": "wa", "を": "ô",  "ん": "N",  "ゔ": "vư",
    "ぁ": "a",  "ぃ": "i",  "ぅ": "ư",  "ぇ": "ê",  "ぉ": "ô",
}

def _convert_kana_chunk(chunk: str) -> str:
    h = kata_to_hira(chunk)
    syllables = []
    i = 0
    n = len(h)
    geminate = False

    while i < n:
        ch = h[i]
        if ch == "っ":
            geminate = True
            i += 1
            continue
        if ch == "ー":
            if syllables and not syllables[-1].endswith(":"):
                syllables[-1] += ":"
            i += 1
            continue

        # 2-char combo
        if i + 1 < n and h[i:i + 2] in COMBO_MAP:
            syl = COMBO_MAP[h[i:i + 2]]
            i += 2
        elif ch in SINGLE_MAP:
            syl = SINGLE_MAP[ch]
            i += 1
        else:
            # Non-kana punctuation/separator
            if ch in "・/、, ":
                if syllables and syllables[-1] != " / ":
                    syllables.append(" / " if ch in "・/、," else " ")
            i += 1
            continue

        if syl == "N":
            if syllables and not syllables[-1].endswith(" "):
                syllables[-1] += "n"
            else:
                syllables.append("n")
            geminate = False
            continue

        # Handle geminate (っ): add stop consonant to previous syllable
        if geminate:
            if syllables and not syllables[-1].endswith(" "):
                c0 = syl[0]
                stop = "t" if syl.startswith("ch") else (c0 if c0 in "kstpbcdfghjmrwz" else "t")
                syllables[-1] += stop
            geminate = False

        # Handle Hiragana long vowels (おう -> ô:, えい -> ê:, うう -> ư:, ああ -> a:, いい -> i:)
        if syllables and not syllables[-1].endswith(" ") and not syllables[-1].endswith(":"):
            prev = syllables[-1]
            if syl == "ư" and prev.endswith("ô"):
                syllables[-1] += ":"
                continue
            if syl == "ô" and prev.endswith("ô"):
                syllables[-1] += ":"
                continue
            if syl == "i" and prev.endswith("ê"):
                syllables[-1] += ":"
                continue
            if syl == "ư" and prev.endswith("ư"):
                syllables[-1] += ":"
                continue
            if syl == "a" and prev.endswith("a"):
                syllables[-1] += ":"
                continue

        syllables.append(syl)

    # Join syllables with hyphens, preserving " / " and " "
    out = ""
    for s in syllables:
        if s in (" / ", " "):
            out += s
        elif not out or out.endswith(" "):
            out += s
        else:
            out += "-" + s
    return out.strip(" -/")

def kana_to_viet(text: str) -> str:
    """Convert any Japanese kana string (may contain ~, parentheses, dots, slashes) to clean Vietnamese phonetics."""
    if not text:
        return "-"
    s = text.strip().strip("`* ")
    if not s or s == "-":
        return "-"
    # Remove okurigana dots (e.g. あ.う -> あう) and leading/trailing dashes
    s = s.replace(".", "")
    # If text contains Kanji + Furigana like 会社（かいしゃ）, prefer the Furigana inside parentheses!
    if re.search(r"[\u4e00-\u9fff]", s):
        m = re.findall(r"[（(]([^）)]+)[）)]", s)
        if m:
            s = " / ".join(m)
        else:
            # Strip Kanji if mixed without furigana
            kana_only = re.findall(r"[ぁ-んァ-ヶー～〜・、,/ \-]+", s)
            s = "".join(kana_only).strip()
            if not s:
                return "-"

    # Split by commas/slashes/middle-dots to preserve multiple readings cleanly
    parts = [p.strip() for p in re.split(r"[、,/・]", s) if p.strip()]
    converted = []
    for p in parts:
        prefix = "~" if p.startswith(("～", "~", "-")) else ""
        suffix = "~" if p.endswith(("～", "~", "-")) and len(p) > 1 else ""
        core = p.strip("～~- ()（）")
        if not core:
            continue
        res = _convert_kana_chunk(core)
        if res:
            converted.append(f"{prefix}{res}{suffix}")
    return ", ".join(converted) if converted else "-"

def update_markdown_file(path: Path) -> bool:
    text = path.read_text(encoding="utf-8")
    orig = text
    lines = text.splitlines()
    new_lines = []

    hv_col_idx = None
    kana_col_idx = None
    on_col_idx = None
    kun_col_idx = None
    in_table = False

    for line in lines:
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|")]
            # Detect table header
            if not in_table:
                hv_col_idx = None
                kana_col_idx = None
                on_col_idx = None
                kun_col_idx = None
                for idx, c in enumerate(cells):
                    cl = c.lower()
                    if "hán" in cl and "việt" in cl:
                        hv_col_idx = idx
                    elif any(k in cl for k in ("cách đọc", "kana", "hiragana")):
                        kana_col_idx = idx
                    elif "âm on" in cl or cl == "on":
                        on_col_idx = idx
                    elif "âm kun" in cl or cl == "kun":
                        kun_col_idx = idx
                in_table = True
                if hv_col_idx is not None:
                    cells[hv_col_idx] = "Phiên âm Việt"
                    new_lines.append("| " + " | ".join(cells) + " |")
                    continue
                new_lines.append(line)
                continue

            # Separator row
            if all(set(c.replace(" ", "")) <= {":", "-"} for c in cells if c):
                new_lines.append(line)
                continue

            # Data row in a table that had Hán-Việt column
            if hv_col_idx is not None and hv_col_idx < len(cells):
                if kana_col_idx is not None and kana_col_idx < len(cells):
                    phon = kana_to_viet(cells[kana_col_idx])
                    cells[hv_col_idx] = f"`{phon}`" if phon != "-" else "-"
                elif on_col_idx is not None or kun_col_idx is not None:
                    on_raw = cells[on_col_idx] if (on_col_idx is not None and on_col_idx < len(cells)) else ""
                    kun_raw = cells[kun_col_idx] if (kun_col_idx is not None and kun_col_idx < len(cells)) else ""
                    on_p = kana_to_viet(on_raw.split(",")[0].split("・")[0]) if on_raw.strip("` -") else ""
                    kun_p = kana_to_viet(kun_raw.split(",")[0].split("・")[0]) if kun_raw.strip("` -") else ""
                    parts = [p for p in (on_p, kun_p) if p and p != "-"]
                    cells[hv_col_idx] = f"`{' / '.join(parts)}`" if parts else "-"
                new_lines.append("| " + " | ".join(cells) + " |")
                continue
        else:
            in_table = False
            hv_col_idx = None

        # Replace inline flashcard mentions like: "Cách đọc: **xxx** · Hán–Việt: **YYY**"
        if "Hán–Việt:" in line or "Hán-Việt:" in line:
            m = re.search(r"Cách đọc:\s*\*\*([^*]+)\*\*", line)
            if m:
                phon = kana_to_viet(m.group(1))
                line = re.sub(r"·\s*Hán[–-]Việt:\s*\*\*[^*]+\*\*", f"· Phiên âm: `{phon}`", line)
            else:
                m2 = re.search(r"`([^`]+)`\)\s*·\s*Hán[–-]Việt:\s*\*\*[^*]+\*\*", line)
                if m2:
                    phon = kana_to_viet(m2.group(1))
                    line = re.sub(r"·\s*Hán[–-]Việt:\s*\*\*[^*]+\*\*", f"· Phiên âm: `{phon}`", line)
                else:
                    # Kanji flashcard: "Hán–Việt: **XXX** · On: `yyy` · Kun: `zzz`"
                    mk = re.search(r"On:\s*`([^`]+)`\s*·\s*Kun:\s*`([^`]+)`", line)
                    if mk:
                        on_p = kana_to_viet(mk.group(1).split(",")[0]) if mk.group(1) != "-" else ""
                        kun_p = kana_to_viet(mk.group(2).split(",")[0]) if mk.group(2) != "-" else ""
                        parts = [p for p in (on_p, kun_p) if p and p != "-"]
                        line = re.sub(r"Hán[–-]Việt:\s*\*\*[^*]+\*\*", f"Phiên âm: `{' / '.join(parts) or '-'}`", line)

        # Update headings/notes referencing "(Tiếng Việt + Hán–Việt)" or "(Đã Việt hóa + Hán–Việt)"
        line = (
            line.replace("(Tiếng Việt + Hán–Việt)", "(Tiếng Việt + Phiên âm Việt)")
                .replace("(Hán–Việt + Nghĩa Tiếng Việt)", "(Phiên âm Việt + Nghĩa Tiếng Việt)")
                .replace("(Đã Việt hóa + Hán–Việt)", "(Tiếng Việt + Phiên âm Việt)")
                .replace("(Hán–Việt + Âm On/Kun)", "(Phiên âm Việt + Âm On/Kun)")
                .replace("(VI + Hán–Việt)", "(VI + Phiên âm Việt)")
                .replace("**âm Hán–Việt**", "**Phiên âm Việt dễ đọc**")
                .replace("âm Hán–Việt", "phiên âm Việt")
                .replace("cột **Hán–Việt**", "cột **Phiên âm Việt**")
                .replace("đọc Hán–Việt trước", "đọc phiên âm Việt thành tiếng trước")
        )
        new_lines.append(line)

    updated = "\n".join(new_lines) + ("\n" if orig.endswith("\n") else "")
    if updated != orig:
        path.write_text(updated, encoding="utf-8")
        return True
    return False

def update_csvs():
    for lvl in ("N5", "N4", "N3"):
        csv_path = ROOT / lvl / "01_Vocabulary" / "Flashcards" / f"jlpt-{lvl.lower()}-full.csv"
        if not csv_path.exists():
            continue
        with csv_path.open("r", encoding="utf-8-sig") as f:
            rows = list(csv.DictReader(f))
        fieldnames = ["expression", "reading", "phien_am_viet", "meaning_vi", "meaning", "tags"]
        with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
            w = csv.DictWriter(f, fieldnames=fieldnames)
            w.writeheader()
            for r in rows:
                r["phien_am_viet"] = kana_to_viet(r.get("reading", ""))
                w.writerow({k: r.get(k, "") for k in fieldnames})
        print(f"Updated CSV {csv_path.name} ({len(rows)} rows)")

def main():
    # Self-test first
    samples = [
        "ありがとう", "せんせい", "がっこう", "べんきょう", "にほんご",
        "しんぶん", "ざっし", "コーヒー", "ちょっと", "かいしゃいん",
        "あした", "だいじょうぶ", "しつれいします", "りゅうこう", "さんせい",
    ]
    print("=== Phonetic Self-Test ===")
    for s in samples:
        print(f"  {s} -> {kana_to_viet(s)}")

    changed = 0
    for md in sorted(ROOT.rglob("*.md")):
        if update_markdown_file(md):
            changed += 1
    print(f"Updated {changed} Markdown files across topics/japanese/")
    update_csvs()

if __name__ == "__main__":
    main()
