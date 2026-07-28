import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },

  // You can expose other APTs you need here.
  // ...
})

// --------- Expose window-control API for the custom titlebar ---------
contextBridge.exposeInMainWorld('windowControls', {
  minimize() {
    ipcRenderer.send('window:minimize')
  },
  maximizeOrRestore() {
    ipcRenderer.send('window:maximize-or-restore')
  },
  close() {
    ipcRenderer.send('window:close')
  },
  isMaximized() {
    return ipcRenderer.invoke('window:is-maximized') as Promise<boolean>
  },
  onMaximizeChange(callback: (isMaximized: boolean) => void) {
    const listener = (_event: Electron.IpcRendererEvent, isMaximized: boolean) =>
      callback(isMaximized)
    ipcRenderer.on('window:maximize-changed', listener)
    return () => ipcRenderer.off('window:maximize-changed', listener)
  },
})
