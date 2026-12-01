import asyncio
import re
from pathlib import Path
import edge_tts

ROOT = Path(r"D:\knowledge-base\topics\japanese")
AUDIO_ROOT = Path(r"D:\knowledge-base\assets\audio\japanese")

VOICE_F = "ja-JP-NanamiNeural"
VOICE_M = "ja-JP-KeitaNeural"

RATE_BY_LVL = {
    "N5": "-12%",
    "N4": "-5%",
    "N3": "+0%",
}

MALE_ROLES = ("男", "父", "夫", "駅員", "部長", "課長", "上司", "社長", "先輩", "医者", "店長", "アナウンサー", "係員", "先生")

async def synth_bytes(text: str, voice: str, rate: str) -> bytes:
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return b""
    for attempt in range(3):
        try:
            comm = edge_tts.Communicate(clean, voice=voice, rate=rate)
            chunks = []
            async for msg in comm.stream():
                if msg["type"] == "audio":
                    chunks.append(msg["data"])
            return b"".join(chunks)
        except Exception:
            await asyncio.sleep(1.0 * (attempt + 1))
    return b""

def extract_listening_turns(md_text: str):
    """Extract (q_num, q_prompt, [(voice, line_text), ...]) from PHẦN 3."""
    m = re.search(r"(?m)^#\s+PHẦN 3.*$", md_text)
    if not m:
        return []
    part3 = md_text[m.start():]
    # Stop at ĐÁP ÁN section if present
    m_ans = re.search(r"(?m)^#\s+.*ĐÁP ÁN.*$", part3, re.I)
    if m_ans:
        part3 = part3[:m_ans.start()]

    # Split by **Câu XX.**
    q_blocks = re.split(r"(?m)(?=^\*\*Câu\s+\d+\.\*\*)", part3)
    questions = []
    for blk in q_blocks:
        qm = re.match(r"^\*\*Câu\s+(\d+)\.\*\*\s*(.+)", blk.strip())
        if not qm:
            continue
        q_num = qm.group(1)
        q_prompt = re.sub(r"（[^）]*）|\([^)]*\)", "", qm.group(2)).strip()
        # Extract lines starting with >
        turns = []
        for raw_ln in blk.splitlines():
            ln = raw_ln.strip()
            if not ln.startswith(">"):
                continue
            body = ln.lstrip(">").strip()
            if not body or body.startswith("**[Kịch bản") or body.startswith("**Cách làm") or body.startswith("**Hướng dẫn"):
                continue
            # Remove markdown formatting
            body = body.replace("**", "").replace("`", "").strip()
            # Check speaker prefix like 男： or 女： or 駅員：
            sm = re.match(r"^([^：:]{1,12})[：:]\s*(.+)$", body)
            if sm:
                role, speech = sm.group(1).strip(), sm.group(2).strip()
                voice = VOICE_M if any(r in role for r in MALE_ROLES) else VOICE_F
                turns.append((voice, speech))
            else:
                turns.append((VOICE_F, body))
        if turns:
            questions.append((q_num, q_prompt, turns))
    return questions

def wrap_scripts_in_details(md_text: str, lvl: str, stem: str) -> str:
    """Add Audio MP3 link at top of PHẦN 3 and collapse [Kịch bản] blocks into <details>."""
    rel_audio = f"../../../../assets/audio/japanese/{lvl}/{stem}.mp3"
    audio_banner = (
        f"> 🎧 **Audio Nghe hiểu MP3 (Giọng Nhật Nam/Nữ tự nhiên):** "
        f"[▶️ Mở file Audio {stem}.mp3]({rel_audio}) "
        f"*(Bấm nghe trước — KHÔNG mở kịch bản bên dưới cho tới khi chọn xong đáp án!)*"
    )

    m = re.search(r"(?m)^(#\s+PHẦN 3[^\n]*\n)", md_text)
    if not m:
        return md_text

    head = md_text[:m.end()]
    tail = md_text[m.end():]

    if "Audio Nghe hiểu MP3" not in tail:
        tail = "\n" + audio_banner + "\n" + tail

    # Collapse each > **[Kịch bản...]** blockquote into <details> (idempotent)
    if "<summary>📜 Mở Kịch bản" not in tail:
        kb_pattern = re.compile(
            r"(?m)(^>\s*\*\*\[Kịch bản[^\n]*\n(?:^>[^\n]*\n)*)"
        )
        def _repl(match):
            block = match.group(1).rstrip("\n")
            return (
                "<details>\n"
                "<summary>📜 Mở Kịch bản (chỉ xem SAU khi đã nghe Audio)</summary>\n\n"
                f"{block}\n\n"
                "</details>\n"
            )
        tail = kb_pattern.sub(_repl, tail)

    return head + tail

async def process_exam(lvl: str, md_path: Path, sem: asyncio.Semaphore):
    async with sem:
        text = md_path.read_text(encoding="utf-8")
        questions = extract_listening_turns(text)
        out_dir = AUDIO_ROOT / lvl
        out_dir.mkdir(parents=True, exist_ok=True)
        out_mp3 = out_dir / f"{md_path.stem}.mp3"

        rate = RATE_BY_LVL[lvl]
        if not out_mp3.exists() or out_mp3.stat().st_size < 10_000:
            audio_parts = []
            # Intro
            audio_parts.append(await synth_bytes(f"聴解テスト。{lvl}。", VOICE_F, rate))
            for q_num, q_prompt, turns in questions:
                # Question number & prompt
                intro = f"問題 {q_num}。{q_prompt}" if q_prompt else f"問題 {q_num}。"
                audio_parts.append(await synth_bytes(intro, VOICE_F, rate))
                for voice, speech in turns:
                    audio_parts.append(await synth_bytes(speech, voice, rate))
            out_mp3.write_bytes(b"".join(audio_parts))

        updated = wrap_scripts_in_details(text, lvl, md_path.stem)
        if updated != text:
            md_path.write_text(updated, encoding="utf-8")
        return md_path.name, len(questions), out_mp3.stat().st_size

async def main():
    sem = asyncio.Semaphore(4)
    tasks = []
    for lvl in ("N5", "N4", "N3"):
        exam_dir = ROOT / lvl / "10_Mock_Exams"
        for md_path in sorted(exam_dir.glob("de-thi-thu-*.md")):
            tasks.append(process_exam(lvl, md_path, sem))

    results = await asyncio.gather(*tasks)
    total_bytes = sum(sz for _, _, sz in results)
    print(f"Generated/verified {len(results)} mock exam MP3s, total size: {total_bytes / (1024*1024):.2f} MB")
    for name, qcnt, sz in results[:5]:
        print(f"  sample: {name} -> {qcnt} questions, {sz/1024:.1f} KB")

if __name__ == "__main__":
    asyncio.run(main())
