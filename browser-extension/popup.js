const sendKb = document.querySelector('#send-kb')
const copy = document.querySelector('#copy')
const downloadBtn = document.querySelector('#download-md')
const status = document.querySelector('#status')
const transcript = document.querySelector('#transcript')
let fallbackMarkdown = ''
let fallbackTitle = 'chatgpt-session'

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Some Chromium popup windows reject the async API when focus changes.
    transcript.value = text
    transcript.hidden = false
    transcript.focus()
    transcript.select()
    try {
      if (document.execCommand('copy')) {
        transcript.hidden = true
        transcript.value = ''
        return true
      }
    } catch {
      // Leave the selected transcript available for Ctrl+C.
    }
    return false
  }
}

function triggerMarkdownDownload(text, title) {
  const safeName = (title || 'chatgpt-session')
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u1ef9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'chatgpt-session'
  const blob = new Blob([text], {type: 'text/markdown;charset=utf-8'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${safeName}.md`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}

async function initialize() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})
  if (tab?.id == null || tab.incognito) return
  const expectedUrl = tab.url ? chatPageUrl(tab.url) : null
  if (tab.url && !expectedUrl) return

  copy.disabled = false
  if (sendKb) sendKb.disabled = false
  status.textContent = 'Hỗ trợ phiên siêu dài (đóng popup giữa chừng vẫn chạy ngầm đến hết).'

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (fallbackMarkdown) triggerMarkdownDownload(fallbackMarkdown, fallbackTitle)
    })
  }

  async function runViaBackgroundOrDirect(mode) {
    if (sendKb) sendKb.disabled = true
    copy.disabled = true
    if (downloadBtn) downloadBtn.hidden = true
    transcript.hidden = true
    transcript.value = ''
    status.textContent = mode === 'kb-inbox'
      ? 'Đang quét toàn bộ phiên chat (có thể đóng popup, xem tiến độ góc phải trang)…'
      : 'Đang tải các lượt tin nhắn…'

    try {
      // Uu tien chay qua Service Worker (background.js) de phien cuc dai khong bi ngat hay mat quyen Clipboard
      if (chrome.runtime?.sendMessage) {
        const bgRes = await chrome.runtime.sendMessage({
          type: 'kb-run-capture',
          tabId: tab.id,
          expectedUrl,
          mode,
        })
        if (bgRes?.error) throw new Error(bgRes.error)
        if (bgRes?.ok) {
          const countStr = bgRes.count.toLocaleString('vi-VN')
          const charStr = bgRes.chars.toLocaleString('vi-VN')
          const coverage = bgRes.partial ? ' (Lưu ý: có thể còn lượt ẩn)' : ''
          if (bgRes.bridge_ok) {
            status.textContent = mode === 'kb-inbox'
              ? (bgRes.duplicate
                ? `Đã copy lại ${countStr} lượt (${charStr} ký tự) — bản này đã có trong dump.md.`
                : ` Xong! Đã đẩy ${countStr} lượt (${charStr} ký tự) vào inbox/dump.md & Clipboard!${coverage}`)
              : `Đã sao chép trọn vẹn ${countStr} lượt (${charStr} ký tự) vào Clipboard!${coverage}`
            return
          }
          // Neu daemon 8766 dang tat -> thu copy tren trinh duyet + hien nut tai file .md
          if (bgRes.text) {
            fallbackMarkdown = bgRes.text
            fallbackTitle = bgRes.title || 'chatgpt-session'
            const copied = await writeClipboard(bgRes.text)
            if (downloadBtn) downloadBtn.hidden = false
            status.textContent = copied
              ? `Đã chép ${countStr} lượt (${charStr} ký tự) vào Clipboard! (Bật Bat-Phim-Tat-CtrlAltS.vbs để tự đẩy vào dump.md)`
              : `Phiên quá dài (${charStr} ký tự) và cầu nối 8766 đang tắt -> bấm nút "Tải xuống file .md" ở trên!`
            return
          }
        }
      }

      // Fallback truc tiep (giu tuong thich 100% voi bo unit test coc-coc-copy.cjs)
      const [execution] = await chrome.scripting.executeScript({
        target: {tabId: tab.id},
        func: captureChat,
        args: [expectedUrl],
      })
      const result = execution?.result
      if (!result?.text) {
        throw new Error(result?.error || execution?.error?.message || 'Không đọc được tab ChatGPT.')
      }
      const copied = await writeClipboard(result.text)
      const count = result.count.toLocaleString('vi-VN')
      const coverage = result.partial ? ' Có thể còn lượt chưa tải được.' : ''
      status.textContent = copied
        ? `Đã sao chép ${count} lượt.${coverage} Dùng Ctrl+V để dán.`
        : `Đã lấy ${count} lượt.${coverage} Bấm Ctrl+C để chép đoạn đã chọn.`
    } catch (error) {
      status.textContent = error.message || 'Chưa sao chép được. Hãy thử lại.'
    } finally {
      copy.disabled = false
      if (sendKb) sendKb.disabled = false
    }
  }

  if (sendKb) {
    sendKb.addEventListener('click', () => runViaBackgroundOrDirect('kb-inbox'))
  }
  copy.addEventListener('click', () => runViaBackgroundOrDirect('copy-only'))
}

initialize().catch(() => { status.textContent = 'Không đọc được tab hiện tại.' })
