let currentSettings = {
  fontFamily: '',
  fontSize: '15',
  hideSidebar: true,
  hideComposer: true,
  mediaBlur: true,
  hideMetrics: true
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
      [data-testid="cellInnerDiv"] button[role="button"] span,
      [data-testid="tweetTextarea_0"],
      [data-testid="tweetTextarea_0"] * {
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
      main [data-testid="primaryColumn"] > div > div:has([data-testid="tweetTextarea_0"]),
      [data-testid="inline_reply_offscreen"] {
        opacity: 0 !important;
        transition: opacity 0.3s ease !important;
        z-index: 99 !important; /* Ensure it stays above other elements when visible */
      }
      main [data-testid="primaryColumn"] > div > div:first-child:hover,
      main [data-testid="primaryColumn"] > div > div:first-child:focus-within,
      main [data-testid="primaryColumn"] > div > div:focus-within:has([data-testid="tweetTextarea_0"]),
      main [data-testid="primaryColumn"] > div > div:hover:has([data-testid="tweetTextarea_0"]),
      [data-testid="inline_reply_offscreen"]:hover,
      [data-testid="inline_reply_offscreen"]:focus-within {
        opacity: 1 !important;
      }
    `;
  }

  // Media Blur (Zen/Stealth Mode)
  if (currentSettings.mediaBlur) {
    css += `
      [data-testid="tweetPhoto"], 
      [data-testid="videoPlayer"], 
      [data-testid="card.wrapper"] {
        filter: blur(20px) grayscale(100%) !important;
        transition: filter 0.3s ease !important;
      }

      div:hover > [data-testid="tweetPhoto"],
      div:hover > [data-testid="videoPlayer"],
      div:hover > [data-testid="card.wrapper"],
      [data-testid="tweetPhoto"]:hover,
      [data-testid="videoPlayer"]:hover,
      [data-testid="card.wrapper"]:hover {
        filter: blur(0) grayscale(0) !important;
      }
    `;
  }

  // Hide interactive metrics (Zen Mode)
  if (currentSettings.hideMetrics) {
    css += `
      /* 隐藏评论、转发、点赞、书签的数字 */
      [data-testid="reply"] span,
      [data-testid="retweet"] span,
      [data-testid="like"] span,
      [data-testid="bookmark"] span,
      [data-testid="app-text-transition-container"],
      /* 隐藏查看数量的数字 */
      a[href*="/analytics"] span {
        display: none !important;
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
  hideComposer: true,
  mediaBlur: true,
  hideMetrics: true
}, (result) => {
  applySettings(result);
});

// Listen for updates from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateSettings') {
    applySettings(request.settings);
  }
});
