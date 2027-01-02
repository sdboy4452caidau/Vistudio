// Cầu nối an toàn giữa giao diện và tiến trình chính (contextIsolation)
const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('vstudio', {
  isDesktop: true,
  comfy: req => ipcRenderer.invoke('comfy', req),
  version: () => ipcRenderer.invoke('app-version'),
  pathOf: file => webUtils.getPathForFile(file),
  transcode: (path, type) => ipcRenderer.invoke('transcode', path, type),
  saveExport: opts => ipcRenderer.invoke('save-export', opts),
  youtubeSettings: () => ipcRenderer.invoke('yt-settings'),
  youtubeUpload: opts => ipcRenderer.invoke('yt-upload', opts),
  onUploadProgress: cb => ipcRenderer.on('yt-progress', (_e, p) => cb(p)),
  onUpdate: cb => ipcRenderer.on('update-status', (_e, s) => cb(s)),
  installUpdate: () => ipcRenderer.invoke('install-update')
});
