const { contextBridge, ipcRenderer } = require('electron')

// 通过 contextBridge 安全地向渲染进程暴露 API
contextBridge.exposeInMainWorld('electronAPI', {
  // 数据库操作桥接（后续扩展）
  invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
  on: (channel, callback) => {
    ipcRenderer.on(channel, (_event, ...args) => callback(...args))
  },
})
