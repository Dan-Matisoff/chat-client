const { contextBridge, ipcRenderer } = require('electron')

const userIdArg = process.argv.find(arg => arg.startsWith('--user-id='));
const userId = userIdArg ? userIdArg.split('=')[1] : null;
const convoIdArg = process.argv.find(arg => arg.startsWith('--convo-id='));
const convoId = convoIdArg ? convoIdArg.split('=')[1] : null;
const selfIdArg = process.argv.find(arg => arg.startsWith('--self-id='));
const selfId = selfIdArg ? selfIdArg.split('=')[1] : null;

contextBridge.exposeInMainWorld('electronAPI', {
  // we can also expose variables, not just functions
  userId,convoId,selfId,
  //getInfo: (callback) => ipcRenderer.on('initialize-window', (event, user, cid) => callback(user, cid)),
  getMessages: (targetID) => ipcRenderer.invoke('get-messages', targetID),
  sendMsg: (msg) => ipcRenderer.invoke('send-message', convoId, selfId, msg),
})