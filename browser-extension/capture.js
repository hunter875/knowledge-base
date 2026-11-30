function chatPageUrl(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return null
    if (['chatgpt.com', 'chat.openai.com'].includes(url.hostname) &&
        /^\/(?:(?:g\/[^/]+\/)?c\/[\w-]+|share\/[\w-]+)\/?$/.test(url.pathname)) {
      return url.origin + url.pathname.replace(/\/$/, '')
    }
    if (url.hostname === 'claude.ai' && /^\/chat\/[\w-]+\/?$/.test(url.pathname)) {
      return url.origin + url.pathname.replace(/\/$/, '')
    }
    if (url.hostname === 'gemini.google.com' && /^\/(?:u\/\d+\/)?app(?:\/[\w-]+)?\/?$/.test(url.pathname)) {
      return url.origin + url.pathname.replace(/\/$/, '')
    }
  } catch {
    return null
  }
  return null
}

async function captureChat(expectedUrl) {
  // Chromium serializes this function for injection without its outer scope.
  const pageUrl = location.origin + location.pathname.replace(/\/$/, '')
  const isChatGPT = ['chatgpt.com', 'chat.openai.com'].includes(location.hostname) &&
    /^\/(?:(?:g\/[^/]+\/)?c\/[\w-]+|share\/[\w-]+)\/?$/.test(location.pathname)
  const isClaude = location.hostname === 'claude.ai' && /^\/chat\/[\w-]+\/?$/.test(location.pathname)
  const isGemini = location.hostname === 'gemini.google.com' && /^\/(?:u\/\d+\/)?app(?:\/[\w-]+)?\/?$/.test(location.pathname)
  if (location.protocol !== 'https:' || (!isChatGPT && !isClaude && !isGemini)) {
    return {error: 'Mở một cuộc trò chuyện ChatGPT, Claude hoặc Gemini đã lưu rồi thử lại.'}
  }
  const atExpectedChat = () => location.origin + location.pathname.replace(/\/$/, '') ===
    (expectedUrl || pageUrl)
  if (!atExpectedChat()) return {error: 'Tab đã chuyển sang cuộc trò chuyện khác.'}

  const authors = isClaude
    ? '[data-testid="user-message"], .font-claude-message, .font-claude-response'
    : isGemini
      ? 'user-query, model-response'
      : '[data-message-author-role="user"], [data-message-author-role="assistant"]'
  const turns = '[data-turn="user"], [data-turn="assistant"], [data-testid^="conversation-turn-"]'
  const units = ['data-content-search-unit-key', 'data-chatgpt-search-unit-key']
    .flatMap(attribute => ['user', 'assistant'].map(role => `[${attribute}$=":${role}"]`)).join(', ')
  const userBody = isClaude ? '[data-testid="user-message"]' : isGemini ? 'user-query' : '[data-user-message-bubble]'
  const assistantBody = isClaude ? '.font-claude-message, .font-claude-response' : isGemini ? 'model-response' : '[data-markdown-text-style="assistant-message"]'
  const messages = isChatGPT ? `${authors}, ${units}` : authors
  const selector = isChatGPT ? `${messages}, ${turns}, ${userBody}, ${assistantBody}` : authors
  const assistantName = isClaude ? 'Claude' : isGemini ? 'Gemini' : 'ChatGPT'
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

  let toast = null
  function updateToast(msg) {
    try {
      if (typeof document.createElement !== 'function' || !document.body?.appendChild) return
      if (!toast) {
        toast = document.createElement('div')
        toast.id = '__kb_capture_toast'
        toast.style.cssText = 'position:fixed;top:16px;right:16px;z-index:2147483647;background:#13294b;color:#fff;padding:10px 14px;border-radius:8px;font:600 13px/1.4 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.28);pointer-events:none;'
        document.body.appendChild(toast)
      }
      toast.textContent = msg
    } catch {}
  }
  function removeToast() {
    try { if (toast?.remove) toast.remove() } catch {}
  }

  function isRendered(element) {
    if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false
    if (element.getClientRects().length) return true
    return getComputedStyle(element).display === 'contents' &&
      [...element.children].some(isRendered)
  }

  function messageElements() {
    const candidates = [...document.querySelectorAll(selector)].filter(isRendered)
    const visible = new Set(candidates)
    return candidates.filter(element => {
      if (element.matches(authors)) return true
      if (element.matches(`${userBody}, ${assistantBody}`)) {
        return !visible.has(element.parentElement?.closest(messages))
      }
      if (element.matches(units)) {
        return ![...element.querySelectorAll(messages)].some(child => visible.has(child))
      }
      return ![...element.querySelectorAll(selector)].some(child => visible.has(child))
    })
  }

  let first = messageElements()[0]
  for (let attempt = 0; !first && attempt < 15 && atExpectedChat(); attempt++) {
    await delay(200)
    first = messageElements()[0]
  }
  if (!atExpectedChat()) return {error: 'Tab đã chuyển sang cuộc trò chuyện khác.'}
  if (!first) {
    const count = document.querySelectorAll(selector).length
    return {error: count
      ? `ChatGPT có ${count} khối tin nhắn nhưng chưa hiển thị khối nào.`
      : `Trang không có khối tin nhắn ChatGPT (trạng thái: ${document.readyState}).`}
  }
  const documentRoot = document.documentElement
  if (document.querySelector('[data-testid="stop-button"], [data-testid="stop-generating-button"], [aria-label="Stop streaming"], [aria-label="Dừng tạo"]')) {
    return {error: 'Chờ ChatGPT trả lời xong rồi sao chép.'}
  }

  // Chon container cuon chinh co khoang cuon lon nhat
  let bestScroller = null
  let bestRange = -1
  let cur = first.parentElement
  while (cur && cur !== documentRoot) {
    const ov = getComputedStyle(cur).overflowY
    const range = (cur.scrollHeight || 0) - (cur.clientHeight || 0)
    if (/^(auto|scroll|overlay)$/.test(ov) && range > 0 && range >= bestRange) {
      bestScroller = cur
      bestRange = range
    }
    cur = cur.parentElement
  }
  const scroller = bestScroller || document.scrollingElement || documentRoot
  const reversed = getComputedStyle(scroller).flexDirection === 'column-reverse'
  const extent = () => Math.max(0, scroller.scrollHeight - scroller.clientHeight)
  const position = () => reversed ? extent() + scroller.scrollTop : scroller.scrollTop
  const original = scroller.scrollTop
  const move = target => scroller.scrollTo({
    top: reversed ? target - extent() : target,
    behavior: 'instant',
  })

  const deadline = performance.now() + 240000
  const rows = []
  const rowMap = new Map()
  let gap = false
  let sawAttachments = false

  function stripSpeakerPrefix(str) {
    return str.replace(/^(?:ChatGPT said|You said|ChatGPT đã nói|Bạn đã nói):?\s*/i, '').trim()
  }

  function readableText(body) {
    let text = (body.innerText ?? body.textContent ?? '').trim()
    for (const block of body.querySelectorAll('pre, table')) {
      if (!isRendered(block)) continue
      const originalBlock = block.innerText?.trim()
      if (!originalBlock || !text.includes(originalBlock)) continue
      let formatted
      if (block.tagName === 'PRE') {
        const codeEl = typeof block.querySelector === 'function' ? block.querySelector('code') : null
        const langMatch = codeEl?.className ? String(codeEl.className).match(/language-([\w+-]+)/) : null
        const lang = langMatch ? langMatch[1] : ''
        const cleanCode = (codeEl?.innerText ?? originalBlock).trim()
        const fence = '`'.repeat(Math.max(3, ...[...cleanCode.matchAll(/`+/g)].map(match => match[0].length + 1)))
        formatted = `${fence}${lang}\n${cleanCode}\n${fence}`
      } else {
        const tableRows = [...block.rows].map(row => [...row.cells].map(
          cell => cell.innerText.trim().replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ')
        ))
        if (!tableRows.length || !tableRows[0].length) continue
        const width = Math.max(...tableRows.map(row => row.length))
        const makeRow = row => `| ${Array.from({length: width}, (_, i) => row[i] || '').join(' | ')} |`
        formatted = [makeRow(tableRows[0]), makeRow(Array(width).fill('---')), ...tableRows.slice(1).map(makeRow)].join('\n')
      }
      text = text.replace(originalBlock, () => formatted)
    }
    if (body.querySelector('img, a[download], [data-testid*="attachment"]')) sawAttachments = true
    return text
  }

  function extractKey(element, role, text, occurrences) {
    const unitKey = element.dataset.contentSearchUnitKey || element.dataset.chatgptSearchUnitKey
    const testId = element.dataset.testid
    const id = element.dataset.messageId || element.dataset.chatgptSelectionMessageId ||
      element.dataset.chatgptSearchMessageIds || element.dataset.turnId || unitKey ||
      (testId && /^conversation-turn-\d+$/.test(testId) ? testId : null)
    if (id) return 'id:' + id
    const signature = JSON.stringify([role, text])
    const occurrence = (occurrences.get(signature) || 0) + 1
    occurrences.set(signature, occurrence)
    return signature + ':' + occurrence
  }

  function read() {
    const occurrences = new Map()
    const batch = []
    for (const element of messageElements()) {
      const heading = element.querySelector('h5, h6, [role="heading"]')
      const headingText = heading?.textContent.trim() || ''
      const unitKey = element.dataset.contentSearchUnitKey || element.dataset.chatgptSearchUnitKey
      const unitRole = unitKey?.split(':').at(-1)
      const role = element.dataset.messageAuthorRole || element.dataset.turn ||
        (unitRole === 'user' || element.matches(userBody) ? 'user' :
          unitRole === 'assistant' || element.matches(assistantBody) ? 'assistant' :
          /^(you said|bạn đã nói):?$/i.test(headingText) ? 'user' :
          /^(chatgpt said|chatgpt đã nói):?$/i.test(headingText) ? 'assistant' : 'unknown')
      const body = element.matches(authors) ? element : element.querySelector('[data-message-content]') || element
      let text = readableText(body)
      if (body === element && headingText && text.startsWith(headingText)) {
        text = text.slice(headingText.length).trim()
      }
      text = stripSpeakerPrefix(text)
      const key = extractKey(element, role, text, occurrences)
      // Ghi nhan ca shell chua hydrate (text rong) voi key on dinh de giu thu tu,
      // khi cuon toi noi text se duoc cap nhat ghi de len shell do!
      if (!text && !key.startsWith('id:')) continue
      batch.push({key, role, text, element})
    }
    return batch
  }

  function append(batch) {
    const nonEmptyBatch = batch.filter(row => row.text)
    if (!nonEmptyBatch.length && !batch.length) return
    const freshIds = batch.filter(row => !rowMap.has(row.key))
    if (rows.length && freshIds.length === batch.length && freshIds.length) gap = true

    for (const row of batch) {
      const existing = rowMap.get(row.key)
      if (!existing) {
        const entry = {key: row.key, role: row.role, text: row.text, element: row.element}
        rows.push(entry)
        rowMap.set(row.key, entry)
      } else {
        // QUAN TRONG: Luon cap nhat noi dung day du hon khi tin nhan duoc hydrate vao khung nhin!
        if (row.text.length > existing.text.length) {
          existing.text = row.text
        }
        if (existing.role === 'unknown' && row.role !== 'unknown') {
          existing.role = row.role
        }
        existing.element = row.element
      }
    }
  }

  try {
    updateToast('Knowledge Base: Đang kéo lên đầu phiên chat…')
    const initial = read()
    let oldest = []
    let stable = 0
    let priorBoundary = ''
    while (stable < 4 && performance.now() < deadline && atExpectedChat()) {
      move(0)
      await delay(stable >= 2 ? 160 : 100)
      oldest = read()
      const boundary = JSON.stringify([oldest[0]?.key, oldest.length, extent()])
      stable = boundary === priorBoundary ? stable + 1 : 0
      priorBoundary = boundary
    }
    append(oldest)

    // Luon cuon quet tu dau toi cuoi khi extent() > 0 de hydrate toan bo cac luot bi content-visibility/lazy-render!
    if (extent() > 0) {
      move(0)
      await delay(120)
      append(read())
      let stepCount = 0
      while (position() < extent() - 2 && performance.now() < deadline && atExpectedChat()) {
        const previous = position()
        const prevExtent = extent()
        move(Math.min(prevExtent, previous + Math.max(1, Math.floor(scroller.clientHeight * 0.7))))
        await delay(110)
        append(read())
        stepCount++
        if (stepCount % 4 === 0) {
          const filled = rows.filter(r => r.text).length
          updateToast(`Knowledge Base: Đã gom ${filled}/${rows.length} lượt tin nhắn…`)
        }
        if (position() <= previous + 0.5) {
          await delay(220)
          append(read())
          if (extent() <= prevExtent && position() <= previous + 0.5) break
        }
      }
    }

    // Luot vet bo sung: neu con bat ky shell nao chua co text (do luot qua nhanh chua kip hydrate),
    // cuon thang vao giua khung nhin tung luot do va cho hydrate!
    const missing = rows.filter(r => !r.text && r.element && typeof r.element.scrollIntoView === 'function')
    if (missing.length > 0 && performance.now() < deadline && atExpectedChat()) {
      updateToast(`Knowledge Base: Đang vét thêm ${missing.length} lượt chưa tải kịp…`)
      for (const item of missing) {
        if (performance.now() >= deadline || !atExpectedChat()) break
        try {
          item.element.scrollIntoView({block: 'center', behavior: 'instant'})
          for (let w = 0; w < 4; w++) {
            await delay(120)
            append(read())
            if (item.text) break
          }
        } catch {}
      }
    }

    move(extent())
    await delay(120)
    const newest = read()
    append(newest)

    if (!atExpectedChat() || document.documentElement !== documentRoot) {
      return {error: 'Tab đã chuyển sang cuộc trò chuyện khác.'}
    }

    const hydratedRows = rows.filter(r => r.text)
    const missingCount = rows.length - hydratedRows.length
    const partial = stable < 4 || gap || missingCount > 0 || position() < extent() - 2 ||
      !initial.filter(r => r.text).every(row => rowMap.get(row.key)?.text) ||
      !newest.filter(r => r.text).every(row => rowMap.get(row.key)?.text)

    if (!hydratedRows.length) return {error: 'Không tìm thấy văn bản để sao chép.'}
    const text = hydratedRows.map(row => {
      const speaker = {assistant: assistantName, user: 'Người dùng', unknown: 'Tin nhắn'}[row.role]
      return `[${speaker}]\n${row.text}`
    }).join('\n\n')
    const title = (document.title || '').replace(/\s*[-–—]\s*(ChatGPT|Claude|Google Gemini|Gemini)\s*$/i, '').trim()
    updateToast(`Hoàn tất: ${hydratedRows.length} lượt (${text.length.toLocaleString('vi-VN')} ký tự)!`)
    await delay(300)
    return {text, count: hydratedRows.length, partial, attachments_detected: sawAttachments,
            title: title.slice(0, 180), source_url: pageUrl}
  } finally {
    removeToast()
    if (atExpectedChat() && scroller.isConnected) scroller.scrollTo({top: original, behavior: 'instant'})
  }
}

if (typeof module !== 'undefined') module.exports = {captureChat, chatPageUrl}
