// Klaviaturadan qısayol (Hotkey) basıldıqda işə düşür
chrome.commands.onCommand.addListener((command) => {
  if (command === "toggle-snip-mode") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      
      // Əgər tab yoxdursa və ya brauzerin daxili qorunan səhifəsidirsə, mesaj göndərmə
      if (!activeTab || activeTab.url.startsWith("chrome://") || activeTab.url.startsWith("edge://")) {
        return;
      }

      // Mesajı göndəririk və yarana biləcək əlaqə xətasını .catch ilə sakitləşdiririk
      chrome.tabs.sendMessage(activeTab.id, { action: "INIT_SNIP_PIP" })
        .catch((err) => {
          console.log("SnipPip: Aktiv tab hələ hazır deyil və ya yenilənməlidir.", err.message);
        });
    });
  }
});