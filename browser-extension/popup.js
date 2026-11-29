const sendKb = document.querySelector('#send-kb')
const copy = document.querySelector('#copy')
const downloadBtn = document.querySelector('#download-md')
const status = document.querySelector('#status')
const transcript = document.querySelector('#transcript')
const KB_BRIDGE = 'http://127.0.0.1:8766'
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

async function sendDirectToBridge(mode, result, expectedUrl) {
  if (typeof fetch !== 'function') return null
  const saveInbox = mode === 'kb-inbox'
  const route = saveInbox ? '/ingest' : '/copy'
  const response = await fetch(KB_BRIDGE + route, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-KB-Bridge': '1',
    },
    body: JSON.stringify({
      text: result.text,
      title: result.title || 'ChatGPT Session',
      source_url: result.source_url || expectedUrl || '',
      count: result.count || 0,
      save_inbox: saveInbox,
      also_copy: true,
    }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data?.error || `HTTP ${response.status}`)
  return data
}

async function initialize() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})
  if (tab?.id == null || tab.incognito) return
  const expectedUrl = tab.url ? chatPageUrl(tab.url) : null
  if (tab.url && !expectedUrl) return

  copy.disabled = false
  if (sendKb) sendKb.disabled = false
  status.textContent = 'Sẵn sàng thu thập toàn bộ phiên chat (không giới hạn độ dài).'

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
      ? 'Đang cuộn & quét toàn bộ phiên chat (xem tiến độ ở góc phải trang)…'
      : 'Đang tải các lượt tin nhắn…'

    try {
      // Thu chay qua Service Worker truoc; neu trinh duyet chua nap SW ("Receiving end does not exist") thi tu chuyen muot sang chay truc tiep!
      if (chrome.runtime?.sendMessage) {
        let bgRes = null
        try {
          bgRes = await chrome.runtime.sendMessage({
            type: 'kb-run-capture',
            tabId: tab.id,
            expectedUrl,
            mode,
          })
        } catch (swError) {
          if (!/Receiving end does not exist|message port closed/i.test(String(swError?.message || swError))) {
            throw swError
          }
          bgRes = null
        }

        if (bgRes) {
          if (bgRes.error) throw new Error(bgRes.error)
          if (bgRes.ok) {
            const countStr = bgRes.count.toLocaleString('vi-VN')
            const charStr = bgRes.chars.toLocaleString('vi-VN')
            const coverage = bgRes.partial ? ' (Lưu ý: có thể còn lượt ẩn)' : ''
            if (bgRes.bridge_ok) {
              status.textContent = mode === 'kb-inbox'
                ? (bgRes.duplicate
                  ? `Đã copy lại ${countStr} lượt (${charStr} ký tự) — bản này đã có trong dump.md.`
                  : `Xong! Đã đẩy ${countStr} lượt (${charStr} ký tự) vào inbox/dump.md & Clipboard!${coverage}`)
                : `Đã sao chép trọn vẹn ${countStr} lượt (${charStr} ký tự) vào Clipboard!${coverage}`
              return
            }
            if (bgRes.text) {
              fallbackMarkdown = bgRes.text
              fallbackTitle = bgRes.title || 'chatgpt-session'
              const copied = await writeClipboard(bgRes.text)
              if (downloadBtn) downloadBtn.hidden = false
              status.textContent = copied
                ? `Đã chép ${countStr} lượt (${charStr} ký tự) vào Clipboard!`
                : `Phiên rất dài (${charStr} ký tự) -> bấm nút "Tải xuống file .md" ở trên!`
              return
            }
          }
        }
      }

      // Chay truc tiep: inject thang captureChat vao tab (khong can F5 tab, khong phu thuoc Service Worker!)
      const [execution] = await chrome.scripting.executeScript({
        target: {tabId: tab.id},
        func: captureChat,
        args: [expectedUrl],
      })
      const result = execution?.result
      if (!result?.text) {
        throw new Error(result?.error || execution?.error?.message || 'Không đọc được tab ChatGPT.')
      }

      const countStr = result.count.toLocaleString('vi-VN')
      const charStr = result.text.length.toLocaleString('vi-VN')
      const coverage = result.partial ? ' Có thể còn lượt chưa tải được.' : ''

      // Thu day thang qua cong 127.0.0.1:8766 (luu vao dump.md + ghi Clipboard Windows khong lo mat focus!)
      try {
        const bridgeOut = await sendDirectToBridge(mode, result, expectedUrl)
        if (bridgeOut) {
          status.textContent = mode === 'kb-inbox'
            ? (bridgeOut.status === 'duplicate'
              ? `Đã copy lại ${countStr} lượt (${charStr} ký tự) — bản này đã có trong dump.md.`
              : `Xong! Đã đẩy ${countStr} lượt (${charStr} ký tự) vào inbox/dump.md & Clipboard!${coverage}`)
            : `Đã sao chép ${countStr} lượt (${charStr} ký tự).${coverage} Dùng Ctrl+V để dán.`
          return
        }
      } catch {
        // Neu khong goi duoc bridge (hoac trong moi truong unit test), roi xuong writeClipboard mac dinh
      }

      fallbackMarkdown = result.text
      fallbackTitle = result.title || 'chatgpt-session'
      const copied = await writeClipboard(result.text)
      if (!copied && downloadBtn) downloadBtn.hidden = false
      status.textContent = copied
        ? `Đã sao chép ${countStr} lượt.${coverage} Dùng Ctrl+V để dán.`
        : `Đã lấy ${countStr} lượt.${coverage} Bấm Ctrl+C để chép đoạn đã chọn.`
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
