const endpoint = 'http://127.0.0.1:8765'
const tokenKey = 'brainCaptureToken'
const previewSave = document.querySelector('#preview-save')
const confirmSave = document.querySelector('#confirm-save')
const pairForm = document.querySelector('#pair-form')
const tokenInput = document.querySelector('#capture-token')
const review = document.querySelector('#capture-review')
const saveStatus = document.querySelector('#save-status')
let candidate = null

async function localAPI(path, token, payload) {
  const response = await fetch(endpoint + path, {
    method: 'POST',
    headers: {'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
    credentials: 'omit',
    signal: AbortSignal.timeout(12000),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(typeof result.detail === 'string' ? result.detail : `Lỗi HTTP ${response.status}`)
  return result
}

async function initializeSave() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})
  if (tab?.id == null || tab.incognito || (tab.url && !chatPageUrl(tab.url))) return
  previewSave.disabled = false
  previewSave.addEventListener('click', async () => {
    const token = (await chrome.storage.local.get(tokenKey))[tokenKey]
    if (!token) {
      pairForm.hidden = false
      tokenInput.focus()
      return
    }
    candidate = null
    review.hidden = true
    previewSave.disabled = true
    saveStatus.textContent = 'Đang đọc các lượt trong tab…'
    try {
      const [execution] = await chrome.scripting.executeScript({
        target: {tabId: tab.id}, func: captureChat, args: [chatPageUrl(tab.url)],
      })
      const result = execution?.result
      if (!result?.text) throw new Error(result?.error || 'Không đọc được chat.')
      const payload = {
        title: result.title, text: result.text, source_url: result.source_url, source_type: 'chatgpt',
        capture_coverage: result.partial ? 'partial' : 'unverified',
      }
      const preview = await localAPI('/api/process/preview', token, payload)
      document.querySelector('#capture-reviewed-text').value = preview.capture.text
      const coverage = result.partial ? 'Có dấu hiệu thiếu lượt.' : 'Chưa xác minh đủ toàn bộ lượt.'
      const attachments = result.attachments_detected ? ' Phát hiện ảnh hoặc tệp. Bản xem trước có phần văn bản.' : ''
      document.querySelector('#capture-details').textContent =
        `${result.count} lượt · ${preview.redactions} đoạn được che. ${coverage}${attachments}`
      candidate = {payload, token}
      review.hidden = false
      saveStatus.textContent = ''
    } catch (error) {
      saveStatus.textContent = error.message
    } finally { previewSave.disabled = false }
  })
}

pairForm.addEventListener('submit', async event => {
  event.preventDefault()
  const token = tokenInput.value.trim()
  if (!/^[A-Za-z0-9_-]{24,128}$/.test(token)) {
    saveStatus.textContent = 'Mã ghép nối chưa đúng định dạng.'
    return
  }
  try {
    await localAPI('/api/capture/heartbeat', token, {})
    await chrome.storage.local.set({[tokenKey]: token})
    tokenInput.value = ''
    pairForm.hidden = true
    saveStatus.textContent = 'Đã ghép nối. Bấm xem trước để đọc chat này.'
  } catch (error) { saveStatus.textContent = error.message }
})

confirmSave.addEventListener('click', async () => {
  if (!candidate) return
  const {payload, token} = candidate
  confirmSave.disabled = true
  previewSave.disabled = true
  try {
    const result = await localAPI('/api/process', token, payload)
    saveStatus.textContent = result.status === 'duplicate'
      ? 'Cuộc trò chuyện này đã có trong kho.'
      : 'Đã lưu nguồn. Mở kho tri thức để xem tiến độ.'
    candidate = null
    review.hidden = true
  } catch (error) { saveStatus.textContent = error.message }
  finally {
    confirmSave.disabled = false
    previewSave.disabled = false
  }
})

document.querySelector('#open-brain').onclick = () => chrome.tabs.create({url: endpoint})
initializeSave().catch(error => { saveStatus.textContent = error.message })
