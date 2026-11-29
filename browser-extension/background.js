importScripts('capture.js')

const KB_BRIDGE = 'http://127.0.0.1:8766'
let activeRun = false

async function pushToBridge(route, payload) {
  const response = await fetch(KB_BRIDGE + route, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-KB-Bridge': '1',
    },
    body: JSON.stringify(payload),
  })
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data?.error || `HTTP ${response.status}`)
  }
  return data
}

async function runFullCapture({tabId, expectedUrl, mode}) {
  if (activeRun) {
    return {error: 'Đang thu thập phiên hiện tại, vui lòng chờ vài giây…'}
  }
  activeRun = true
  try {
    await chrome.action.setBadgeBackgroundColor({color: '#1d4ed8'})
    await chrome.action.setBadgeText({text: '…'})

    const [execution] = await chrome.scripting.executeScript({
      target: {tabId},
      func: captureChat,
      args: [expectedUrl],
    })
    const result = execution?.result
    if (!result?.text) {
      throw new Error(result?.error || execution?.error?.message || 'Không đọc được tab ChatGPT.')
    }

    const saveInbox = mode === 'kb-inbox'
    const route = saveInbox ? '/ingest' : '/copy'
    let bridgeResult = null
    let bridgeError = null

    try {
      bridgeResult = await pushToBridge(route, {
        text: result.text,
        title: result.title || 'ChatGPT Session',
        source_url: result.source_url || expectedUrl || '',
        count: result.count || 0,
        save_inbox: saveInbox,
        also_copy: true,
      })
    } catch (err) {
      bridgeError = err.message
    }

    await chrome.action.setBadgeBackgroundColor({color: bridgeResult ? '#15803d' : '#b45309'})
    await chrome.action.setBadgeText({text: bridgeResult ? 'OK' : '!'})
    setTimeout(() => chrome.action.setBadgeText({text: ''}).catch(() => {}), 5000)

    const summary = {
      ok: true,
      count: result.count,
      chars: result.text.length,
      partial: result.partial,
      title: result.title,
      source_url: result.source_url,
      bridge_ok: !!bridgeResult,
      duplicate: !!bridgeResult?.duplicate || bridgeResult?.status === 'duplicate',
      bridge_error: bridgeError,
      text: bridgeResult ? undefined : result.text, // Chi tra text lon ve popup neu can fallback
      timestamp: Date.now(),
    }
    await chrome.storage.local.set({kbLastSummary: summary})
    return summary
  } catch (error) {
    await chrome.action.setBadgeBackgroundColor({color: '#dc2626'})
    await chrome.action.setBadgeText({text: 'ERR'})
    setTimeout(() => chrome.action.setBadgeText({text: ''}).catch(() => {}), 5000)
    return {error: error.message || 'Lỗi thu thập cuộc trò chuyện.'}
  } finally {
    activeRun = false
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'kb-run-capture') {
    runFullCapture(message).then(sendResponse).catch(err => sendResponse({error: err.message}))
    return true
  }
})
