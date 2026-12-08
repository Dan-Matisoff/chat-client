const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('versions', {
  node: () => process.versions.node,
  chrome: () => process.versions.chrome,
  electron: () => process.versions.electron,
  ping: () => ipcRenderer.invoke('ping'),
  // we can also expose variables, not just functions

  chatBox: (inputUser, inputID) => ipcRenderer.send('make-chat-window',inputUser, inputID),
  // login: () => ipcRenderer.send('login'),
  // login_results: (callback) => ipcRenderer.on('login_results', (event, uid, username) => callback(uid, username)),
  login: () => ipcRenderer.invoke('login'),
  getConvos: () => ipcRenderer.invoke('get-convos'),
  addConvo: () => ipcRenderer.invoke('add-convo'),
})