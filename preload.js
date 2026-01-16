const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {

  /* ===============================
     GEMINI (UNCHANGED)
  ================================ */
  chatWithGemini: async (message) => {
    console.log("📤 Sending to Gemini via ipcRenderer:", message);
    try {
      const reply = await ipcRenderer.invoke('gemini-chat', message);
      console.log("✅ Reply from main:", reply);
      return reply;
    } catch (err) {
      console.error("❌ Error in chatWithGemini:", err);
      return "⚠️ Error in preload communication";
    }
  },

  /* ===============================
     FULLSCREEN CONTROLS
  ================================ */

  // Toggle fullscreen (button / F11 sync)
  toggleFullscreen: () => ipcRenderer.invoke('toggle-fullscreen'),

  // 🔥 NEW — Get current fullscreen state (for icon sync after refresh)
  isFullscreen: () => ipcRenderer.invoke('is-fullscreen')

});
