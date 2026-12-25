const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

let win;

const notesPath = () => path.join(app.getPath('userData'), 'notes.json');

function readNotes() {
  let json;
  try {
    json = fs.readFileSync(notesPath(), 'utf8');
  } catch {
    return null; // first run: no notes yet
  }
  try {
    JSON.parse(json);
    return json;
  } catch {
    // Damaged file: set it aside instead of letting the next save overwrite it.
    fs.renameSync(notesPath(), notesPath() + '.damaged-' + Date.now());
    return null;
  }
}

// Assign returnValue once only: the first assignment is what gets sent.
ipcMain.on('notes:load', event => {
  event.returnValue = readNotes();
});

// The page sends every edit here at once and asks for a save a moment later.
// Whatever is still unsaved when the app exits gets written then.
let unsaved = null;

function writeNotes(json) {
  try {
    // Write a new file, then swap it in, so a crash can't leave half a file.
    const temp = notesPath() + '.tmp';
    fs.writeFileSync(temp, json, { flush: true });
    fs.renameSync(temp, notesPath());
    unsaved = null;
    return true;
  } catch {
    return false;
  }
}
const writeUnsaved = () => { if (unsaved !== null) writeNotes(unsaved); };

ipcMain.on('notes:edit', (event, json) => { unsaved = json; });
ipcMain.on('notes:save', (event, json) => { event.returnValue = writeNotes(json); });

function createWindow() {
  win = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 420,
    minHeight: 480,
    backgroundColor: '#000000',
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false },
  });
  // The app is one local page: never open or navigate to anything else.
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.on('session-end', writeUnsaved); // Windows is shutting down
  win.once('ready-to-show', () => win.show());
  win.loadFile('index.html');
}

// Only one copy at a time, so two windows can't overwrite each other's notes.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  Menu.setApplicationMenu(null);
  app.whenReady().then(createWindow);
  app.on('will-quit', writeUnsaved);
  app.on('window-all-closed', () => app.quit());
}
