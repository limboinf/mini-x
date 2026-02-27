let currentSettings = {
  fontFamily: '',
  fontSize: '15',
  hideSidebar: true,
  hideComposer: true,
  mediaBlur: true,
  hideMetrics: true,
  hideIcon: true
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
      article, [data-testid="articleBody"],
      [data-testid="twitterArticleRichTextView"],
      .DraftEditor-root,
      [data-testid="tweetText"] {
        font-family: ${currentSettings.fontFamily} !important;
      }
    `;
  }

  // Custom Font Size - Targeting tweet texts, user info, articles, and long-form content
  if (currentSettings.fontSize) {
    const fontSizeNum = parseInt(currentSettings.fontSize);
    css += `
      /* Handle Tweet Text and Article Body */
      [data-testid="tweetText"], 
      [data-testid="tweetText"] *,
      [data-testid="articleBody"],
      [data-testid="articleBody"] *,
      [data-testid="twitterArticleRichTextView"],
      [data-testid="twitterArticleRichTextView"] *,
      .DraftEditor-root,
      .DraftEditor-root *,
      article [dir="auto"],
      article [dir="ltr"],
      [data-testid="cellInnerDiv"] button[role="button"] span,
      [data-testid="tweetTextarea_0"],
      [data-testid="tweetTextarea_0"] * {
        font-size: ${fontSizeNum}px !important;
        line-height: 1.6 !important;
      }
      
      /* Target the parent article for specific article-only pages if they exist */
      article section div[dir="auto"] {
        font-size: ${fontSizeNum}px !important;
        line-height: 1.6 !important;
      }

      /* User Name, Handle, Time */
      [data-testid="User-Name"] span,
      [data-testid="User-Name"] time {
        font-size: ${Math.max(12, fontSizeNum - 2)}px !important;
        line-height: 1.4 !important;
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

  // Favicon logic
  updateFavicon(currentSettings.hideIcon);

  styleEl.textContent = css;
}

let faviconObserver = null;
const transparentIconUrl = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>';

function updateFavicon(hide) {
  const getIconLinks = () => document.querySelectorAll('link[rel~="icon"]');

  if (hide) {
    getIconLinks().forEach(link => {
      if (!link.dataset.originalHref) {
        link.dataset.originalHref = link.href;
      }
      if (link.href !== transparentIconUrl) {
        link.href = transparentIconUrl;
      }
    });

    if (!faviconObserver) {
      faviconObserver = new MutationObserver((mutations) => {
        let shouldUpdate = false;
        mutations.forEach((mutation) => {
          if (mutation.type === 'attributes' && mutation.attributeName === 'href') {
            const link = mutation.target;
            if (link.href !== transparentIconUrl) {
              link.dataset.originalHref = link.href;
              shouldUpdate = true;
            }
          } else if (mutation.type === 'childList') {
            mutation.addedNodes.forEach(node => {
              if (node.nodeName === 'LINK' && node.rel && node.rel.includes('icon')) {
                shouldUpdate = true;
              }
            });
          }
        });

        if (shouldUpdate) {
          getIconLinks().forEach(link => {
            if (!link.dataset.originalHref && link.href !== transparentIconUrl) {
              link.dataset.originalHref = link.href;
            }
            if (link.href !== transparentIconUrl) {
              link.href = transparentIconUrl;
            }
          });
        }
      });

      getIconLinks().forEach(link => {
        faviconObserver.observe(link, { attributes: true, attributeFilter: ['href'] });
      });
      faviconObserver.observe(document.head, { childList: true });
    }
  } else {
    if (faviconObserver) {
      faviconObserver.disconnect();
      faviconObserver = null;
    }
    getIconLinks().forEach(link => {
      if (link.dataset.originalHref) {
        link.href = link.dataset.originalHref;
        delete link.dataset.originalHref;
      }
    });
  }
}

// Load initial settings
chrome.storage.sync.get({
  fontFamily: '',
  fontSize: '15',
  hideSidebar: true,
  hideComposer: true,
  mediaBlur: true,
  hideMetrics: true,
  hideIcon: true
}, (result) => {
  applySettings(result);
});

// Listen for updates from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateSettings') {
    applySettings(request.settings);
  }
});
