document.addEventListener("DOMContentLoaded", async () => {
  const currentTabBtn = document.getElementById("pip-current-btn");
  const tabsListContainer = document.getElementById("tabs-list");

  // Add click listener for the main current page button
  currentTabBtn.addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      triggerPiP(tab.id);
    }
  });

  // Automatically scan and list tabs with active videos on open
  await scanActiveMediaTabs();

  async function scanActiveMediaTabs() {
    try {
      // Query all ordinary web tabs in the current window
      const tabs = await chrome.tabs.query({ currentWindow: true, url: ["http://*/*", "https://*/*"] });
      let activeMediaFound = false;
      tabsListContainer.innerHTML = ""; // Clear loader/empty state

      for (const tab of tabs) {
        // Execute a lightweight check script to see if a video element exists
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            return document.querySelector('video') !== null;
          }
        }, (results) => {
          if (chrome.runtime.lastError || !results || !results[0]) return;
          
          const hasVideo = results[0].result;
          if (hasVideo) {
            activeMediaFound = true;
            renderTabItem(tab);
          }
        });
      }

      // Fallback check if no tabs update the container within a short timeframe
      setTimeout(() => {
        if (!activeMediaFound || tabsListContainer.innerHTML === "") {
          tabsListContainer.innerHTML = '<div class="empty-state">No active video elements detected.</div>';
        }
      }, 400);

    } catch (err) {
      console.error("SnipPip Tab Scanner Error: ", err);
    }
  }

  function renderTabItem(tab) {
    // Remove duplicate fallback empty state if it's there
    const emptyState = tabsListContainer.querySelector('.empty-state');
    if (emptyState) emptyState.remove();

    const tabItem = document.createElement("div");
    tabItem.className = "tab-item";

    tabItem.innerHTML = `
      <div class="tab-info">
        <div class="pulse-dot"></div>
        <span class="tab-title" title="${escapeHtml(tab.title)}">${escapeHtml(tab.title)}</span>
      </div>
      <button class="action-icon-btn" data-tab-id="${tab.id}">Catch</button>
    `;

    // Add specific listener for remote media catching button
    tabItem.querySelector(".action-icon-btn").addEventListener("click", (e) => {
      const targetTabId = parseInt(e.target.getAttribute("data-tab-id"));
      triggerPiP(targetTabId);
    });

    tabsListContainer.appendChild(tabItem);
  }

  function triggerPiP(tabId) {
    chrome.tabs.sendMessage(tabId, { action: "INIT_SNIP_PIP" }, (response) => {
      if (chrome.runtime.lastError) {
        console.warn("SnipPip: Active tab is not ready or injection is blocked.");
      } else {
        window.close(); // Close extension popup on successful execution
      }
    });
  }

  // Utility helper to prevent HTML injection in tab names
  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }
});