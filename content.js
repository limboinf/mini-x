let currentSettings = {
  fontFamily: '',
  fontSize: '15',
  hideSidebar: true,
  hideComposer: true
};

function applySettings(settings) {
  currentSettings = { ...currentSettings, ...settings };
  let styleEl = document.getElementById('mini-x-tweaks-style');

  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'mini-x-tweaks-style';
    document.head.appendChild(styleEl);
  }

  let css = '';

  // Custom Font Family - Globally applied for a consistent text reading experience
  if (currentSettings.fontFamily) {
    css += `
      body, div, span, p, a, 
      [data-testid="tweetText"] {
        font-family: ${currentSettings.fontFamily} !important;
      }
    `;
  }

  // Custom Font Size - Targeting tweet texts, user info (name, handle, time), and "Show X Posts" button
  if (currentSettings.fontSize) {
    const fontSizeNum = parseInt(currentSettings.fontSize);
    css += `
      [data-testid="tweetText"], 
      [data-testid="tweetText"] *,
      [data-testid="cellInnerDiv"] button[role="button"] span {
        font-size: ${fontSizeNum}px !important;
        line-height: 1.5 !important;
      }
      
      /* User Name, Handle, Time */
      [data-testid="User-Name"] span,
      [data-testid="User-Name"] time {
        font-size: ${Math.max(12, fontSizeNum - 2)}px !important;
        line-height: 1.5 !important;
      }
    `;
  }

  // Auto-hide right sidebar and shrink left sidebar container
  if (currentSettings.hideSidebar) {
    css += `
      /* Left Sidebar (Banner) */
      header[role="banner"] {
        opacity: 0 !important;
        width: 0px !important;
        transition: opacity 0.3s ease, width 0.3s ease !important;
        overflow: hidden !important;
      }
      header[role="banner"]:hover, 
      header[role="banner"]:focus-within {
        opacity: 1 !important;
        width: 275px !important; /* Standard expanded width on X */
      }
      
      /* Right Sidebar */
      [data-testid="sidebarColumn"] {
        opacity: 0 !important;
        transition: opacity 0.3s ease !important;
      }
      [data-testid="sidebarColumn"]:hover, 
      [data-testid="sidebarColumn"]:focus-within {
        opacity: 1 !important;
      }
    `;
  }

  // Auto-hide top navigation and top composer (Tweet input box)
  if (currentSettings.hideComposer) {
    css += `
      main [data-testid="primaryColumn"] > div > div:first-child,
      main [data-testid="primaryColumn"] > div > div:has([data-testid="tweetTextarea_0"]) {
        opacity: 0 !important;
        transition: opacity 0.3s ease !important;
        z-index: 99 !important; /* Ensure it stays above other elements when visible */
      }
      main [data-testid="primaryColumn"] > div > div:first-child:hover,
      main [data-testid="primaryColumn"] > div > div:first-child:focus-within,
      main [data-testid="primaryColumn"] > div > div:focus-within:has([data-testid="tweetTextarea_0"]),
      main [data-testid="primaryColumn"] > div > div:hover:has([data-testid="tweetTextarea_0"]) {
        opacity: 1 !important;
      }
    `;
  }

  styleEl.textContent = css;
}

// Load initial settings
chrome.storage.sync.get({
  fontFamily: '',
  fontSize: '15',
  hideSidebar: true,
  hideComposer: true
}, (result) => {
  applySettings(result);
});

// Listen for updates from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateSettings') {
    applySettings(request.settings);
  }
});
