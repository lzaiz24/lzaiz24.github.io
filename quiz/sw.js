// Legacy clients receive this pass-through worker when they choose to update.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim()
    await self.registration.unregister()
  })())
})

self.addEventListener('message', (event) => {
  const port = event.ports[0]
  if (!port || event.data?.type !== 'APPLY_UPDATE') return
  event.waitUntil((async () => {
    try {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const appWindows = windows.filter((client) => new URL(client.url).origin === self.location.origin)
      if (appWindows.length !== 1 || appWindows[0].id !== event.source?.id) throw new Error('请先保存并关闭其他 CiviCore 窗口。')
      port.postMessage({ ok: true })
      await self.skipWaiting()
    } catch (error) {
      port.postMessage({ ok: false, error: error instanceof Error ? error.message : '更新失败。' })
    }
  })())
})
