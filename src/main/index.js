import { app, shell, BrowserWindow, ipcMain, globalShortcut, clipboard } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

let mainWindow = null
let popupWindow = null

// Memorizzazione in memoria (sostituire con database se necessario)
let appSettings = {
  sourceLang: 'auto',
  targetLang: 'it',
  hotkey: 'F9',
  autoTranslate: false,
  theme: 'system'
}
let appHistory = []
let appCache = {}

function createWindow() {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function createPopupWindow() {
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.show()
    popupWindow.focus()
    return
  }

  popupWindow = new BrowserWindow({
    width: 500,
    height: 600,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  popupWindow.on('closed', () => {
    console.log('chiuso')
    popupWindow = null
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    popupWindow.loadURL(process.env['ELECTRON_RENDERER_URL'] + '#popup')
  } else {
    popupWindow.loadFile(join(__dirname, '../renderer/index.html'), { hash: '#popup' })
  }

  popupWindow.show()
  console.log('aperto')
  popupWindow.focus()
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Register global hotkey F9
  globalShortcut.register('F9', () => {
    createPopupWindow()
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  // IPC Handlers per Settings
  ipcMain.handle('get-settings', () => {
    return appSettings
  })

  ipcMain.handle('save-settings', (event, settings) => {
    appSettings = settings
    return true
  })

  // IPC Handlers per History
  ipcMain.handle('get-history', () => {
    return appHistory
  })

  ipcMain.handle('add-to-history', (event, item) => {
    appHistory.unshift(item)
    if (appHistory.length > 100) appHistory.pop()
    return true
  })

  ipcMain.handle('clear-history', () => {
    appHistory = []
    return true
  })

  // IPC Handlers per Cache
  ipcMain.handle('get-cache', (event, key) => {
    return appCache[key] || null
  })

  ipcMain.handle('set-cache', (event, key, value) => {
    appCache[key] = value
    return true
  })

  // IPC Handlers per Clipboard
  ipcMain.handle('copy-to-clipboard', (event, text) => {
    clipboard.writeText(text)
    return true
  })

  // Close popup window
  ipcMain.on('close-popup', () => {
    if (popupWindow && !popupWindow.isDestroyed()) {
      popupWindow.close()
    }
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  // Unregister global shortcuts
  globalShortcut.unregisterAll()
  
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
