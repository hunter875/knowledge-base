import csv
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from deep_translator import GoogleTranslator

ROOT = Path(r"D:\knowledge-base\topics\japanese")
SCRIPTS = Path(r"D:\knowledge-base\scripts")
HV_PATH = SCRIPTS / "hanviet_map.json"
CACHE_PATH = SCRIPTS / "vi_translation_cache.json"

MANUAL_HV = {
    "円": "VIÊN", "気": "KHÍ", "北": "BẮC", "電": "ĐIỆN", "聞": "VĂN",
    "食": "THỰC", "何": "HÀ", "毎": "MỖI", "読": "ĐỘC", "父": "PHỤ",
    "雨": "VŨ", "発": "PHÁT", "者": "GIẢ", "問": "VẤN", "題": "ĐỀ",
    "以": "DĨ", "売": "MẠI", "広": "QUẢNG", "町": "ĐINH", "転": "CHUYỂN",
    "楽": "LẠC", "験": "NGHIỆM", "帰": "QUY", "悪": "ÁC", "図": "ĐỒ",
    "歩": "BỘ", "春": "XUÂN", "夏": "HẠ", "駅": "DỊCH", "曜": "DIỆU",
    "肉": "NHỤC", "貸": "THẢI", "飯": "PHẠN", "昼": "TRÚ", "犬": "KHUYỂN",
    "対": "ĐỐI", "米": "MỄ", "実": "THỰC", "戦": "CHIẾN", "経": "KINH",
    "続": "TỤC", "権": "QUYỀN", "済": "TẾ", "資": "TƯ", "際": "TẾ",
    "面": "DIỆN", "昨": "TẠC", "増": "TĂNG", "直": "TRỰC", "疑": "NGHI",
    "構": "CẤU", "優": "ƯU", "宅": "TRẠCH", "席": "TỊCH", "乗": "THỪA",
    "労": "LAO", "伝": "TRUYỀN", "働": "ĐỘNG", "観": "QUAN", "申": "THÂN",
    "様": "DẠNG", "識": "THỨC", "満": "MÃN", "単": "ĐƠN", "愛": "ÁI",
    "込": "QUỐC TỰ (NHẬP)", "薬": "DƯỢC", "険": "HIỂM", "頼": "LẠI",
    "覚": "GIÁC", "抜": "BẠT", "努": "NỖ", "静": "TĨNH", "婚": "HÔN",
    "遅": "TRÌ", "雑": "TẠP", "賛": "TÁN", "戻": "LỆ", "絵": "HỘI",
    "笑": "TIẾU", "夢": "MỘNG", "緒": "TỰ", "酒": "TỬU", "寝": "TẨM",
    "歯": "XỈ", "雪": "TUYẾT", "誤": "NGỘ", "泳": "VỊNH", "祖": "TỔ",
    "鳴": "MINH", "髪": "PHÁT", "靴": "NGOA", "恥": "SỈ", "幾": "KỶ",
    # Common natural Vietnamese Hán-Việt overrides
    "時": "THỜI", "学": "HỌC", "国": "QUỐC", "会": "HỘI", "社": "XÃ",
    "駅": "DỊCH", "体": "THỂ", "医": "Y", "声": "THANH", "売": "MẠI",
    "変": "BIẾN", "辺": "BIÊN", "弁": "BIỆN", "払": "PHẤT", "仏": "PHẬT",
    "宝": "BẢO", "豊": "PHONG", "没": "MỘT", "万": "VẠN", "黙": "MẶC",
    "訳": "DỊCH", "予": "DỰ", "余": "DƯ", "与": "DỮ", "誉": "DỰ",
    "揺": "DAO", "乱": "LOẠN", "覧": "LÃM", "略": "LƯỢC", "両": "LƯỠNG",
    "緑": "LỤC", "礼": "LỄ", "励": "LỆ", "齢": "LINH", "歴": "LỊCH",
    "恋": "LUYẾN", "練": "LUYỆN", "炉": "LÔ", "労": "LAO", "郎": "LANG",
    "録": "LỤC", "湾": "LOAN", "腕": "OẢN", "広": "QUẢNG", "庁": "SẢNH",
    "応": "ỨNG", "圧": "ÁP", "囲": "VI", "為": "VI", "隠": "ẨN",
    "栄": "VINH", "営": "DOANH", "衛": "VỆ", "塩": "DIÊM", "奥": "ÁO",
    "横": "HOÀNH", "欧": "ÂU", "殴": "ẨU", "黄": "HOÀNG", "温": "ÔN",
    "穏": "ỔN", "仮": "GIẢ", "価": "GIÁ", "画": "HỌA", "壊": "HOẠI",
    "懐": "HOÀI", "絵": "HỘI", "拡": "KHUẾCH", "殻": "XÁC", "覚": "GIÁC",
    "楽": "LẠC", "勧": "KHUYẾN", "巻": "QUYỂN", "歓": "HOAN", "缶": "PHẪU",
    "観": "QUAN", "関": "QUAN", "陥": "HÃM", "顔": "NHAN", "帰": "QUY",
    "気": "KHÍ", "祈": "KỲ", "亀": "QUY", "偽": "NGỤY", "戯": "HÍ",
    "犠": "HY", "旧": "CỰU", "拠": "CỨ", "挙": "CỬ", "狭": "HIỆP",
    "郷": "HƯƠNG", "響": "HƯỞNG", "暁": "HIỂU", "勤": "CẦN", "謹": "CẨN",
    "区": "KHU", "駆": "KHU", "勲": "HUÂN", "薫": "HUÂN", "径": "KÍNH",
    "恵": "HUỆ", "掲": "YẾT", "渓": "KHÊ", "経": "KINH", "継": "KẾ",
    "茎": "HÀNH", "蛍": "HUỲNH", "軽": "KHINH", "鶏": "KÊ", "芸": "NGHỆ",
    "撃": "KÍCH", "欠": "KHUYẾT", "研": "NGHIÊN", "県": "HUYỆN", "倹": "KIỆM",
    "剣": "KIẾM", "険": "HIỂM", "圏": "QUYỂN", "検": "KIỂM", "権": "QUYỀN",
    "献": "HIẾN", "県": "HUYỆN", "顕": "HIỂN", "験": "NGHIỆM", "厳": "NGHIÊM",
    "効": "HIỆU", "広": "QUẢNG", "恒": "HẰNG", "鉱": "KHOÁNG", "号": "HIỆU",
    "国": "QUỐC", "黒": "HẮC", "穀": "CỐC", "砕": "TOÁI", "済": "TẾ",
    "斎": "TRAI", "剤": "TỄ", "桜": "ANH", "冊": "SÁCH", "殺": "SÁT",
    "雑": "TẠP", "参": "THAM", "惨": "THẢM", "桟": "SẠN", "蚕": "TÀM",
    "賛": "TÁN", "残": "TÀN", "糸": "MỊCH", "歯": "XỈ", "児": "NHI",
    "辞": "TỪ", "湿": "THẤP", "実": "THỰC", "写": "TẢ", "社": "XÃ",
    "者": "GIẢ", "煮": "CHỬ", "釈": "THÍCH", "寿": "THỌ", "収": "THU",
    "臭": "XÚ", "従": "TÙNG", "渋": "SÁP", "獣": "THÚ", "縦": "TUNG",
    "祝": "CHÚC", "粛": "TÚC", "処": "XỬ", "暑": "THỬ", "署": "THỰ",
    "緒": "TỰ", "諸": "CHƯ", "叙": "TỰ", "将": "TƯƠNG", "称": "XƯNG",
    "焼": "THIÊU", "証": "CHỨNG", "奨": "TƯỞNG", "条": "ĐIỀU", "状": "TRẠNG",
    "乗": "THỪA", "浄": "TỊNH", "剰": "THẶNG", "畳": "ĐIỆP", "縄": "THẰNG",
    "壌": "NHƯỠNG", "嬢": "NƯƠNG", "譲": "NHƯỢNG", "醸": "NHƯỠNG", "触": "XÚC",
    "嘱": "CHÚC", "伸": "THÂN", "真": "CHÂN", "寝": "TẨM", "慎": "THẬN",
    "尽": "TẬN", "図": "ĐỒ", "粋": "TÚY", "酔": "TÚY", "穂": "TUỆ",
    "随": "TÙY", "髄": "TỦY", "枢": "KHU", "数": "SỐ", "瀬": "LẠI",
    "声": "THANH", "斉": "TỀ", "静": "TĨNH", "摂": "NHIẾP", "節": "TIẾT",
    "専": "CHUYÊN", "戦": "CHIẾN", "浅": "THIỂN", "潜": "TIỀM", "繊": "TIÊM",
    "践": "TIỄN", "銭": "TIỀN", "禅": "THIỀN", "双": "SONG", "壮": "TRÁNG",
    "争": "TRANH", "荘": "TRANG", "捜": "SƯU", "挿": "SÁP", "巣": "SÀO",
    "装": "TRANG", "僧": "TĂNG", "層": "TẦNG", "総": "TỔNG", "騒": "TAO",
    "増": "TĂNG", "憎": "TĂNG", "蔵": "TÀNG", "贈": "TẶNG", "臓": "TẠNG",
    "即": "TỨC", "属": "THUỘC", "続": "TỤC", "堕": "ĐỌA", "対": "ĐỐI",
    "体": "THỂ", "帯": "ĐỚI", "滞": "TRỆ", "台": "ĐÀI", "滝": "LANG",
    "択": "TRẠCH", "沢": "TRẠCH", "単": "ĐƠN", "担": "ĐẢM", "胆": "ĐẢM",
    "団": "ĐOÀN", "弾": "ĐÀN", "断": "ĐOẠN", "痴": "SI", "遅": "TRÌ",
    "昼": "TRÚ", "虫": "TRÙNG", "鋳": "CHÚ", "著": "TRỨ", "庁": "SẢNH",
    "聴": "THÍNH", "勅": "SẮC", "鎮": "TRẤN", "逓": "ĐỆ", "鉄": "THIẾT",
    "転": "CHUYỂN", "点": "ĐIỂM", "伝": "TRUYỀN", "都": "ĐÔ", "党": "ĐẢNG",
    "盗": "ĐẠO", "灯": "ĐĂNG", "当": "ĐƯƠNG", "闘": "ĐẤU", "徳": "ĐỨC",
    "独": "ĐỘC", "読": "ĐỘC", "届": "GIỚI", "縄": "THẰNG", "難": "NAN",
    "弐": "NHỊ", "悩": "NÃO", "脳": "NÃO", "覇": "BÁ", "拝": "BÁI",
    "廃": "PHẾ", "売": "MẠI", "梅": "MAI", "麦": "MẠCH", "発": "PHÁT",
    "髪": "PHÁT", "抜": "BẠT", "繁": "PHỒN", "晩": "VÃN", "蛮": "MAN",
    "卑": "TI", "秘": "BÍ", "碑": "BI", "浜": "TÂN", "賓": "TÂN",
    "頻": "TẦN", "敏": "MẪN", "瓶": "BÌNH", "侮": "VŨ", "福": "PHÚC",
    "払": "PHẤT", "仏": "PHẬT", "併": "TỊNH", "並": "TỊNH", "塀": "TƯỜNG",
    "辺": "BIÊN", "変": "BIẾN", "弁": "BIỆN", "舗": "PHỐ", "穂": "TUỆ",
    "宝": "BẢO", "豊": "PHONG", "褒": "BAO", "没": "MỘT", "翻": "PHIÊN",
    "毎": "MỖI", "万": "VẠN", "満": "MÃN", "免": "MIỄN", "麺": "MIẾN",
    "黙": "MẶC", "戻": "LỆ", "薬": "DƯỢC", "訳": "DỊCH", "予": "DỰ",
    "余": "DƯ", "与": "DỮ", "誉": "DỰ", "揺": "DAO", "様": "DẠNG",
    "謡": "DAO", "来": "LAI", "頼": "LẠI", "乱": "LOẠN", "欄": "LAN",
    "覧": "LÃM", "略": "LƯỢC", "隆": "LONG", "竜": "LONG", "虜": "LỖ",
    "両": "LƯỠNG", "猟": "LIỆP", "緑": "LỤC", "涙": "LỆ", "塁": "LŨY",
    "類": "LOẠI", "礼": "LỄ", "励": "LỆ", "戻": "LỆ", "霊": "LINH",
    "齢": "LINH", "暦": "LỊCH", "歴": "LỊCH", "恋": "LUYẾN", "練": "LUYỆN",
    "錬": "LUYỆN", "炉": "LÔ", "労": "LAO", "郎": "LANG", "朗": "LÃNG",
    "廊": "LANG", "楼": "LÂU", "録": "LỤC", "湾": "LOAN",
}

def load_hv():
    hv = json.loads(HV_PATH.read_text(encoding="utf-8"))
    hv.update(MANUAL_HV)
    HV_PATH.write_text(json.dumps(hv, ensure_ascii=False), encoding="utf-8")
    return hv

def get_word_hv(expr: str, hv: dict) -> str:
    kanjis = [ch for ch in expr if "\u4e00" <= ch <= "\u9fff"]
    if not kanjis:
        return "-"
    parts = [hv.get(k, "?") for k in kanjis]
    if all(p == "?" for p in parts):
        return "-"
    return " ".join(parts)

import requests

def translate_batch(batch_items):
    """Translate list of English strings via Google GTX endpoint (single-thread friendly, zero rate-limit)."""
    joined = "\n".join(f"[{i}] {s.replace(chr(10), ' ').strip()}" for i, s in enumerate(batch_items))
    for attempt in range(4):
        try:
            r = requests.post(
                "https://translate.googleapis.com/translate_a/single",
                params={"client": "gtx", "sl": "en", "tl": "vi", "dt": "t"},
                data={"q": joined},
                timeout=20,
            )
            if r.status_code == 200:
                res = "".join(seg[0] for seg in r.json()[0] if seg and seg[0])
                out = {}
                for line in res.splitlines():
                    m = re.match(r"^\s*\[(\d+)\]\s*(.+)$", line.strip())
                    if m:
                        idx = int(m.group(1))
                        if 0 <= idx < len(batch_items):
                            out[batch_items[idx]] = m.group(2).strip()
                if len(out) >= len(batch_items) - 3:
                    for s in batch_items:
                        out.setdefault(s, s)
                    return out
            time.sleep(2.0 * (attempt + 1))
        except Exception:
            time.sleep(2.0 * (attempt + 1))
    return {s: s for s in batch_items}

def batch_translate_all(strings):
    cache = {}
    if CACHE_PATH.exists():
        raw_cache = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        # Keep only actually translated entries (not failed English fallbacks)
        cache = {k: v for k, v in raw_cache.items() if v and v.strip().lower() != k.strip().lower()}
    todo = [s for s in sorted(set(strings)) if s and s not in cache]
    print(f"Total unique strings: {len(set(strings))}, valid cached: {len(cache)}, to translate: {len(todo)}", flush=True)
    if todo:
        chunk_size = 55
        chunks = [todo[i:i + chunk_size] for i in range(0, len(todo), chunk_size)]
        for idx, ch in enumerate(chunks, 1):
            cache.update(translate_batch(ch))
            if idx % 10 == 0 or idx == len(chunks):
                print(f"  translated batches: {idx}/{len(chunks)}", flush=True)
                CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
            time.sleep(0.35)
        CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
    return cache

def esc(s: str) -> str:
    return (s or "").replace("|", r"\|").replace("\n", " ").strip()

def first_kana_group(reading: str) -> str:
    if not reading:
        return "Khác"
    ch = reading.lstrip("～〜・(（ ").strip()[:1]
    groups = [
        ("あ行 (あ・い・う・え・お)", "あいうえおぁぃぅぇぉアイウエオ"),
        ("か行 (か〜こ)", "かきくけこがぎぐげごカキクケコガギグゲゴ"),
        ("さ行 (さ〜そ)", "さしすせそざじずぜぞサシスセソザジズゼゾ"),
        ("た行 (た〜と)", "たちつてとだぢづでどっタチツテトダヂヅデドッ"),
        ("な行 (な〜の)", "なにぬねのナニヌネノ"),
        ("は行 (は〜ほ)", "はひふへほばびぶべぼぱぴぷぺぽハヒフヘホバビブベボパピプペポ"),
        ("ま行 (ま〜も)", "まみむめもマミムメモ"),
        ("や行 (や・ゆ・よ)", "やゆよゃゅょヤユヨャュョ"),
        ("ら行 (ら〜ろ)", "らりるれろラリルレロ"),
        ("わ行 (わ・を・ん)", "わをんワヲン"),
    ]
    for label, chars in groups:
        if ch in chars:
            return label
    return "Khác / Ngoại lai"

def main():
    hv = load_hv()

    # 1. Collect all English meanings from vocab CSVs and Kanji MDs
    all_en = []
    vocab_data = {}
    for lvl in ("N5", "N4", "N3"):
        csv_path = ROOT / lvl / "01_Vocabulary" / "Flashcards" / f"jlpt-{lvl.lower()}-full.csv"
        with csv_path.open("r", encoding="utf-8-sig") as f:
            rows = list(csv.DictReader(f))
        vocab_data[lvl] = rows
        for r in rows:
            all_en.append(r.get("meaning", "").strip())

    kanji_data = {}
    for lvl in ("N5", "N4", "N3"):
        md_path = ROOT / lvl / "02_Kanji" / f"full-kanji-{lvl.lower()}.md"
        rows = []
        for ln in md_path.read_text(encoding="utf-8").splitlines():
            if ln.startswith("| ") and not ln.startswith("| STT") and not ln.startswith("| :---:"):
                parts = [c.strip() for c in ln.strip("|").split("|")]
                if len(parts) >= 6:
                    # Handle both old 6-col format and already-updated 8-col format
                    if len(parts) == 6:
                        k_obj = {
                            "kanji": parts[1].replace("**", "").strip(),
                            "strokes": parts[2],
                            "on": parts[3],
                            "kun": parts[4],
                            "meaning_en": parts[5],
                        }
                    else:
                        k_obj = {
                            "kanji": parts[1].replace("**", "").strip(),
                            "strokes": parts[3],
                            "on": parts[4],
                            "kun": parts[5],
                            "meaning_en": (parts[7] if len(parts) > 7 else parts[6]).strip("* "),
                        }
                    rows.append(k_obj)
                    all_en.append(k_obj["meaning_en"])
        kanji_data[lvl] = rows

    vi_map = batch_translate_all(all_en)

    # 2. Rewrite vocab CSVs + Full Vocab Markdowns
    for lvl in ("N5", "N4", "N3"):
        rows = vocab_data[lvl]
        csv_path = ROOT / lvl / "01_Vocabulary" / "Flashcards" / f"jlpt-{lvl.lower()}-full.csv"
        fieldnames = ["expression", "reading", "han_viet", "meaning_vi", "meaning", "tags"]
        with csv_path.open("w", encoding="utf-8-sig", newline="") as f:
            w = csv.DictWriter(f, fieldnames=fieldnames)
            w.writeheader()
            for r in rows:
                expr = r.get("expression", "").strip()
                en = r.get("meaning", "").strip()
                r["han_viet"] = get_word_hv(expr, hv)
                r["meaning_vi"] = vi_map.get(en, en)
                w.writerow({k: r.get(k, "") for k in fieldnames})

        # Write grouped Vietnamese Markdown
        grouped = {}
        for r in rows:
            g = first_kana_group(r.get("reading", ""))
            grouped.setdefault(g, []).append(r)

        md_lines = [
            f"# Toàn bộ {len(rows):,} Từ vựng JLPT {lvl} (Tiếng Việt + Hán–Việt)",
            "",
            f"> **Nguồn chuẩn (Single Source of Truth):** Đã Việt hóa đầy đủ kèm **âm Hán–Việt** cho từ có Kanji. File CSV nhập trực tiếp vào Anki nằm tại [`jlpt-{lvl.lower()}-full.csv`](../Flashcards/jlpt-{lvl.lower()}-full.csv).",
            f"> **Quay lại:** [START-HERE](../../../START-HERE.md) · [Lịch học {lvl}](../../../{lvl}-LICH-HOC-HANG-NGAY.md)",
            "",
            "---",
            "",
        ]
        stt = 1
        for grp, items in grouped.items():
            md_lines.append(f"## {grp} ({len(items)} từ)")
            md_lines.append("")
            md_lines.append("| STT | Từ vựng | Cách đọc | Hán–Việt | Nghĩa Tiếng Việt | Nghĩa gốc (EN) |")
            md_lines.append("| :---: | :--- | :--- | :--- | :--- | :--- |")
            for r in items:
                md_lines.append(
                    f"| {stt} | **{esc(r['expression'])}** | `{esc(r['reading'])}` | {esc(r['han_viet'])} | {esc(r['meaning_vi'])} | *{esc(r['meaning'])}* |"
                )
                stt += 1
            md_lines.append("")

        md_out = ROOT / lvl / "01_Vocabulary" / "Word_List" / f"full-tu-vung-{lvl.lower()}.md"
        md_out.write_text("\n".join(md_lines), encoding="utf-8")
        print(f"Updated {lvl} vocab CSV + MD ({len(rows)} words)")

    # 3. Rewrite Full Kanji Markdowns with Hán-Việt + Vietnamese
    for lvl in ("N5", "N4", "N3"):
        rows = kanji_data[lvl]
        md_lines = [
            f"# Toàn bộ {len(rows)} Chữ Kanji JLPT {lvl} (Hán–Việt + Nghĩa Tiếng Việt)",
            "",
            f"> **Mẹo học nhanh cho người Việt:** Đọc cột **Hán–Việt** trước để liên kết ngay với từ tiếng Việt quen thuộc (ví dụ `参加 = THAM GIA`, `実現 = THỰC HIỆN`), sau đó mới gắn âm On/Kun.",
            f"> **Quay lại:** [START-HERE](../../START-HERE.md) · [Lịch học {lvl}](../../{lvl}-LICH-HOC-HANG-NGAY.md)",
            "",
            "| STT | Kanji | Hán–Việt | Số nét | Âm On | Âm Kun | Nghĩa Tiếng Việt | Nghĩa gốc (EN) |",
            "| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :--- |",
        ]
        for idx, k in enumerate(rows, 1):
            ch = k["kanji"]
            hvr = hv.get(ch, "-")
            vi = vi_map.get(k["meaning_en"], k["meaning_en"])
            md_lines.append(
                f"| {idx} | **{ch}** | **{hvr}** | {k['strokes']} | {k['on']} | {k['kun']} | {esc(vi)} | *{esc(k['meaning_en'])}* |"
            )
        md_lines.append("")
        md_out = ROOT / lvl / "02_Kanji" / f"full-kanji-{lvl.lower()}.md"
        md_out.write_text("\n".join(md_lines), encoding="utf-8")
        print(f"Updated {lvl} Kanji MD ({len(rows)} kanji)")

if __name__ == "__main__":
    main()
