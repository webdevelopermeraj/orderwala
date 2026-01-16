// main.js
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Node 18+ me fetch built-in hai
const fetch = global.fetch || require('node-fetch');

let win; // ✅ global reference

/* ===============================
   IPC HANDLERS (TOP LEVEL)
================================ */

// 🔁 Toggle fullscreen
ipcMain.handle('toggle-fullscreen', () => {
  if (!win) {
    console.log("❌ Window not ready yet");
    return false;
  }

  const isFull = win.isFullScreen();
  win.setFullScreen(!isFull);
  return !isFull; // 👉 new state
});

// 🆕 Get current fullscreen state (REFRESH FIX)
ipcMain.handle('is-fullscreen', () => {
  if (!win) return false;
  return win.isFullScreen();
});

// 🔵 Gemini handler (unchanged)
ipcMain.handle('gemini-chat', async (event, message) => {
  console.log("📩 Gemini handler triggered with:", message);

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyBhNUxUN7tTtaL1859BmVXGVfW6xg6wOnY",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text:
                    "You are an educational AI assistant. User will provide symptoms. Give **only Homeopathy medicines** and their **short formulas** in bullet points. Do NOT give personal medical advice or extra explanations."
                },
                { text: message }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No reply";
  } catch (err) {
    console.error("❌ Gemini API Error:", err);
    return "⚠️ Error connecting to Gemini API";
  }
});

/* ===============================
   WINDOW CREATION
================================ */

function createWindow() {
  win = new BrowserWindow({
    width: 1000,
    height: 700,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, // ✅ security
      nodeIntegration: false // ✅ security
    }
  });

  win.loadFile('login.html');

  // ⌨️ F11 fullscreen support
  win.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });

  
}

/* ===============================
   APP LIFECYCLE
================================ */

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
