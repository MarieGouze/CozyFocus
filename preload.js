const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cozyAPI', {
    // 窗口控制
    minimize: () => ipcRenderer.send('window-minimize'),
    maximize: () => ipcRenderer.send('window-maximize'),
    close: () => ipcRenderer.send('window-close'),
    toggleAlwaysOnTop: () => ipcRenderer.invoke('toggle-always-on-top'),

    // 选择本地音乐文件夹
    selectMusicFolder: () => ipcRenderer.invoke('select-music-folder'),

    // 获取用户数据存储路径
    getUserDataPath: () => ipcRenderer.invoke('get-user-data-path'),
});
