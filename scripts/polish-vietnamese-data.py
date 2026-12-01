import json
import re
from pathlib import Path

SCRIPTS = Path(r"D:\knowledge-base\scripts")
HV_PATH = SCRIPTS / "hanviet_map.json"
CACHE_PATH = SCRIPTS / "vi_translation_cache.json"

# 1. Standard modern Vietnamese Hán-Việt overrides (fixing archaic Unihan readings) + all 166 missing vocab Kanji
HV_FIXES = {
    # Standard modern Vietnamese Hán-Việt overrides
    "年": "NIÊN", "死": "TỬ", "種": "CHỦNG", "長": "TRƯỞNG", "幸": "HẠNH",
    "示": "THỊ", "任": "NHIỆM", "行": "HÀNH", "理": "LÝ", "火": "HỎA",
    "嘘": "HƯ", "否": "PHỦ", "最": "TỐI", "好": "HẢO", "出": "XUẤT",
    "入": "NHẬP", "上": "THƯỢNG", "下": "HẠ", "中": "TRUNG", "大": "ĐẠI",
    "小": "TIỂU", "人": "NHÂN", "生": "SINH", "先": "TIÊN", "前": "TIỀN",
    "後": "HẬU", "新": "TÂN", "古": "CỔ", "高": "CAO", "安": "AN",
    "多": "ĐA", "少": "THIỂU", "早": "TẢO", "明": "MINH", "暗": "ÁM",
    "強": "CƯỜNG", "弱": "NHƯỢC", "重": "TRỌNG", "軽": "KHINH", "近": "CẬN",
    "遠": "VIỄN", "白": "BẠCH", "赤": "XÍCH", "青": "THANH", "本": "BẢN",
    "名": "DANH", "子": "TỬ", "女": "NỮ", "男": "NAM", "手": "THỦ",
    "目": "MỤC", "耳": "NHĨ", "口": "KHẨU", "足": "TÚC", "力": "LỰC",
    "心": "TÂM", "思": "TƯ", "知": "TRI", "見": "KIẾN", "言": "NGÔN",
    "話": "THOẠI", "語": "NGỮ", "書": "THƯ", "作": "TÁC", "使": "SỬ",
    "用": "DỤNG", "動": "ĐỘNG", "立": "LẬP", "休": "HƯU", "住": "TRÚ",
    "待": "ĐÃI", "持": "TRÌ", "送": "TỐNG", "返": "PHẢN", "開": "KHAI",
    "閉": "BẾ", "始": "THỦY", "終": "CHUNG", "起": "KHỞI", "着": "TRƯỚC",
    "買": "MÃI", "借": "TÁ", "教": "GIÁO", "習": "TẬP", "考": "KHẢO",
    "試": "THÍ", "研": "NGHIÊN", "究": "CỨU", "質": "CHẤT", "答": "ĐÁP",
    "正": "CHÍNH", "同": "ĐỒNG", "別": "BIỆT", "特": "ĐẶC", "必": "TẤT",
    "要": "YẾU", "不": "BẤT", "無": "VÔ", "有": "HỮU", "非": "PHI",
    "未": "VỊ", "反": "PHẢN", "再": "TÁI", "各": "CÁC", "全": "TOÀN",
    "半": "BÁN", "倍": "BỘI", "第": "ĐỆ", "番": "PHIÊN", "号": "HIỆU",
    "度": "ĐỘ", "回": "HỒI", "次": "THỨ", "今": "KIM", "昨": "TẠC",
    "週": "CHU", "朝": "TRIÊU", "夕": "TỊCH", "夜": "DẠ", "晩": "VÃN",
    "午": "NGỌ", "分": "PHÂN", "間": "GIAN", "世": "THẾ", "界": "GIỚI",
    "地": "ĐỊA", "方": "PHƯƠNG", "所": "SỞ", "場": "TRƯỜNG", "室": "THẤT",
    "家": "GIA", "屋": "ỐC", "店": "ĐIẾM", "館": "QUÁN", "院": "VIỆN",
    "校": "HIỆU", "園": "VIÊN", "道": "ĐẠO", "路": "LỘ", "橋": "KIỀU",
    "車": "XA", "船": "THUYỀN", "空": "KHÔNG", "天": "THIÊN", "山": "SƠN",
    "川": "XUYÊN", "海": "HẢI", "水": "THỦY", "木": "MỘC", "金": "KIM",
    "土": "THỔ", "石": "THẠCH", "花": "HOA", "草": "THẢO", "林": "LÂM",
    "森": "SÂM", "風": "PHONG", "雲": "VÂN", "電": "ĐIỆN", "光": "QUANG",
    "音": "ÂM", "色": "SẮC", "形": "HÌNH", "味": "VỊ", "物": "VẬT",
    "事": "SỰ", "品": "PHẨM", "料": "LIỆU", "具": "CỤ", "器": "KHÍ",
    "機": "CƠ", "械": "GIỚI", "紙": "CHỈ", "服": "PHỤC", "衣": "Y",
    "茶": "TRÀ", "魚": "NGƯ", "鳥": "ĐIỂU", "牛": "NGƯU", "馬": "MÃ",
    "羊": "DƯƠNG", "虫": "TRÙNG", "病": "BỆNH", "痛": "THỐNG", "元": "NGUYÊN",
    "健": "KIỆN", "康": "KHANG", "命": "MỆNH", "活": "HOẠT", "生": "SINH",
    "老": "LÃO", "若": "NHƯỢC", "親": "THÂN", "母": "MẪU", "兄": "HUYNH",
    "弟": "ĐỆ", "姉": "TỶ", "妹": "MUỘI", "夫": "PHU", "妻": "THÊ",
    "友": "HỮU", "客": "KHÁCH", "主": "CHỦ", "員": "VIÊN", "長": "TRƯỞNG",
    "部": "BỘ", "課": "KHÓA", "係": "HỆ", "職": "CHỨC", "業": "NGHIỆP",
    "仕": "SĨ", "工": "CÔNG", "商": "THƯƠNG", "農": "NÔNG", "産": "SẢN",
    "製": "CHẾ", "造": "TẠO", "建": "KIẾN", "設": "THIẾT", "計": "KẾ",
    "画": "HOẠCH", "法": "PHÁP", "律": "LUẬT", "規": "QUY", "則": "TẮC",
    "制": "CHẾ", "政": "CHÍNH", "治": "TRỊ", "経": "KINH", "済": "TẾ",
    "銀": "NGÂN", "貨": "HÓA", "税": "THUẾ", "費": "PHÍ", "値": "TRỊ",
    "格": "CÁCH", "利": "LỢI", "益": "ÍCH", "損": "TỔN", "害": "HẠI",
    "保": "BẢO", "護": "HỘ", "防": "PHÒNG", "備": "BỊ", "準": "CHUẨN",
    "報": "BÁO", "告": "CÁO", "連": "LIÊN", "絡": "LẠC", "相": "TƯƠNG",
    "談": "ĐÀM", "議": "NGHỊ", "論": "LUẬN", "説": "THUYẾT", "証": "CHỨNG",
    "認": "NHẬN", "許": "HỨA", "可": "KHẢ", "能": "NĂNG", "成": "THÀNH",
    "功": "CÔNG", "敗": "BẠI", "勝": "THẮNG", "負": "PHỤ", "決": "QUYẾT",
    "定": "ĐỊNH", "選": "TUYỂN", "択": "TRẠCH", "比": "TỶ", "較": "GIÁC",
    "差": "SAI", "違": "VI", "似": "TỰ", "類": "LOẠI", "例": "LỆ",
    "係": "HỆ", "関": "QUAN", "対": "ĐỐI", "象": "TƯỢNG", "的": "ĐÍCH",
    "性": "TÍNH", "化": "HÓA", "率": "SUẤT", "量": "LƯỢNG", "数": "SỐ",
    "額": "NGẠCH", "割": "CÁT", "合": "HỢP", "平": "BÌNH", "均": "QUÂN",
    "約": "ƯỚC", "程": "TRÌNH", "限": "HẠN", "以": "DĨ", "外": "NGOẠI",
    "内": "NỘI", "間": "GIAN", "際": "TẾ", "最": "TỐI", "初": "SƠ",
    "末": "MẠT", "期": "KỲ", "代": "ĐẠI", "紀": "KỶ", "史": "SỬ",
    "文": "VĂN", "字": "TỰ", "章": "CHƯƠNG", "句": "CÚ", "意": "Ý",
    "義": "NGHĨA", "表": "BIỂU", "現": "HIỆN", "情": "TÌNH", "感": "CẢM",
    "想": "TƯỞNG", "念": "NIỆM", "記": "KÝ", "憶": "ỨC", "忘": "VONG",
    "希": "HY", "望": "VỌNG", "願": "NGUYỆN", "求": "CẦU", "要": "YẾU",
    "必": "TẤT", "須": "TU", "重": "TRỌNG", "大": "ĐẠI", "切": "THIẾT",
    "急": "CẤP", "速": "TỐC", "遅": "TRÌ", "早": "TẢO", "常": "THƯỜNG",
    "普": "PHỔ", "通": "THÔNG", "般": "BAN", "個": "CÁ", "自": "TỰ",
    "他": "THA", "共": "CỘNG", "公": "CÔNG", "私": "TƯ", "民": "DÂN",
    "官": "QUAN", "軍": "QUÂN", "警": "CẢNH", "察": "SÁT", "裁": "TÀI",
    "判": "PHÁN", "罪": "TỘI", "罰": "PHẠT", "責": "TRÁCH", "義": "NGHĨA",
    "務": "VỤ", "権": "QUYỀN", "利": "LỢI", "由": "DO", "平": "BÌNH",
    "等": "ĐẲNG", "和": "HÒA", "戦": "CHIẾN", "争": "TRANH", "闘": "ĐẤU",
    # All 166 missing vocab Kanji
    "仲": "TRỌNG", "伺": "TỨ", "俳": "BÀI", "僅": "CẬN", "償": "THƯỜNG",
    "刈": "NGẢI", "券": "KHOÁN", "劣": "LIỆT", "匂": "QUỐC TỰ (HƯƠNG)", "卵": "NOÃN",
    "卸": "TÁ", "厚": "HẬU", "吠": "PHỆ", "咲": "TIẾU", "嗅": "KHỨU",
    "噌": "TĂNG", "噛": "GIẢO", "型": "HÌNH", "堀": "QUẬT", "墨": "MẶC",
    "嬉": "HI", "寧": "NINH", "寮": "LIÊU", "寺": "TỰ", "尤": "VƯU",
    "就": "TỰU", "尻": "KHAO", "嵐": "LAM", "巨": "CỰ", "幕": "MẠC",
    "復": "PHỤC", "徴": "TRƯNG", "怠": "ĐÃI", "悟": "NGỘ", "憩": "KHẾ",
    "懸": "HUYỀN", "抵": "ĐỂ", "拶": "TẠT", "挨": "AI", "掴": "QUẶC",
    "掻": "TAO", "揃": "TIỄN", "換": "HOÁN", "握": "ÁC", "操": "THAO",
    "改": "CẢI", "既": "KÝ", "暖": "NOÃN", "曇": "ĐÀM", "材": "TÀI",
    "析": "TÍCH", "枠": "QUỐC TỰ (KHUNG)", "柵": "SÁCH", "棚": "BẰNG", "椀": "OẢN",
    "椅": "Ỷ", "殖": "THỰC", "汗": "HÃN", "汽": "KHÍ", "浴": "DỤC",
    "渇": "KHÁT", "渦": "OA", "溜": "LƯU", "溺": "NỊCH", "漬": "TÍ",
    "濠": "HÀO", "濯": "TRẠC", "焚": "PHẦN", "爆": "BẠO", "狩": "THÚ",
    "率": "SUẤT", "環": "HOÀN", "異": "DỊ", "痩": "SẤU", "癌": "NHAM",
    "癖": "PHÍCH", "眺": "THIẾU", "睡": "THỤY", "瞬": "THUẤN", "砂": "SA",
    "碗": "OẢN", "秒": "MIỂU", "稲": "ĐẠO", "稼": "GIÁ", "競": "CẠNH",
    "範": "PHẠM", "籍": "TỊCH", "絹": "QUYÊN", "維": "DUY", "綴": "XUYẾT",
    "綺": "KHỈ", "線": "TUYẾN", "繋": "HỆ", "罹": "LY", "肌": "CƠ",
    "肩": "KIÊN", "肪": "PHƯƠNG", "肺": "PHẾ", "胃": "VỊ", "胡": "HỒ",
    "脂": "CHI", "脚": "CƯỚC", "膜": "MẠC", "膝": "TẤT", "膳": "THIỆN",
    "臨": "LÂM", "舎": "XÁ", "舟": "CHU", "芽": "NHA", "荷": "HÀ",
    "菌": "KHUẨN", "菜": "THÁI", "蒔": "THÌ", "薄": "BẠC", "薦": "TIẾN",
    "蚊": "VĂN", "融": "DUNG", "街": "NHAI", "衝": "XUNG", "裂": "LIỆT",
    "裏": "LÝ", "複": "PHỨC", "覆": "PHÚC", "覗": "TƯ", "誕": "ĐẢN",
    "誰": "THÙY", "諦": "ĐẾ", "諮": "TƯ", "豚": "ĐỒN", "販": "PHIẾN",
    "貼": "THIẾP", "貿": "MẬU", "賃": "NHẪM", "贅": "CHUẾ", "踊": "DŨNG",
    "蹴": "XÚC", "較": "GIÁC", "逮": "ĐÃI", "郊": "GIAO", "郵": "BƯU",
    "酢": "TẠC", "酸": "TOAN", "醤": "TƯƠNG", "量": "LƯỢNG", "釣": "ĐIẾU",
    "鍋": "OA", "鍵": "KIỆN", "鑑": "GIÁM", "隅": "NGUNG", "雇": "CỐ",
    "雰": "PHÂN", "需": "NHU", "震": "CHẤN", "革": "CÁCH", "頬": "GIÁP",
    "飴": "DI", "飼": "TỰ", "飽": "BÃO", "飾": "SỨC", "餌": "NHỊ",
    "駄": "ĐÀ", "騙": "PHIẾN", "魅": "MỊ", "鹸": "KIỀM", "鼠": "THỬ",
    "鼻": "TỴ",
}

# 2. Specific polysemous machine-translation fixes
EXACT_VI_FIXES = {
    "match": "que diêm",
    "grade (i.e., on a test), academic record": "thành tích, điểm số, học bạ",
    "success, hit": "thành công, thắng lợi",
    "speech, address": "bài phát biểu, diễn thuyết",
    "Rice, Usa, Metre": "Gạo, Mỹ, mét",
    "calling on someone who is ill, enquiry": "thăm người ốm, hỏi thăm",
    "at a time": "mỗi lần, từng chút một (～ずつ)",
    "a bath": "bồn tắm, tắm bồn",
    "to swim": "bơi lội",
    "to love": "yêu thương",
    "to put together": "lắp ghép, kết hợp, hợp tác",
    "variety, kind": "chủng loại, đa dạng",
    "duty, responsibility": "trách nhiệm, bổn phận",
    "information, (military) intelligence": "thông tin",
    "poor, pitiable, pathetic": "đáng thương, tội nghiệp",
    "complete, completion; perfection": "hoàn thành, hoàn thiện",
    "no, the noes": "không, phủ quyết",
}

def clean_vi(en_key: str, vi_val: str) -> str:
    if en_key in EXACT_VI_FIXES:
        return EXACT_VI_FIXES[en_key]
    v = (vi_val or "").strip()
    # Strip awkward literal "để " prefix from English infinitive "to <verb>"
    if en_key.lower().startswith("to ") and v.lower().startswith("để "):
        v = v[3:].strip()
    # Deduplicate repeated comma/semicolon-separated phrases (e.g. "đáng thương, đáng thương")
    parts = [p.strip() for p in re.split(r"[,;]", v) if p.strip()]
    seen = set()
    deduped = []
    for p in parts:
        pl = p.lower()
        if pl not in seen:
            seen.add(pl)
            deduped.append(p)
    if deduped:
        v = ", ".join(deduped)
    return v

def main():
    hv = json.loads(HV_PATH.read_text(encoding="utf-8"))
    hv.update(HV_FIXES)
    HV_PATH.write_text(json.dumps(hv, ensure_ascii=False), encoding="utf-8")
    print(f"Updated hanviet_map.json -> {len(hv)} entries")

    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
    changed = 0
    for k, v in list(cache.items()):
        nv = clean_vi(k, v)
        if nv != v:
            cache[k] = nv
            changed += 1
    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Polished vi_translation_cache.json -> {changed} entries cleaned")

if __name__ == "__main__":
    main()
