document.addEventListener('DOMContentLoaded', () => {
  const fontFamilyInput = document.getElementById('font-family');
  const fontSizeInput = document.getElementById('font-size');
  const fontSizeVal = document.getElementById('font-size-val');
  const hideSidebarToggle = document.getElementById('hide-sidebar');
  const hideComposerToggle = document.getElementById('hide-composer');
  const hideMetricsToggle = document.getElementById('hide-metrics');
  const hideIconToggle = document.getElementById('hide-icon');

  // Load saved settings
  chrome.storage.sync.get({
    fontFamily: '',
    fontSize: '15',
    hideSidebar: true,
    hideComposer: true,
    mediaBlur: true,
    hideMetrics: true,
    hideIcon: true
  }, (result) => {
    fontFamilyInput.value = result.fontFamily;
    fontSizeInput.value = result.fontSize;
    fontSizeVal.textContent = result.fontSize;
    hideSidebarToggle.checked = result.hideSidebar;
    hideComposerToggle.checked = result.hideComposer;
    mediaBlurToggle.checked = result.mediaBlur;
    hideMetricsToggle.checked = result.hideMetrics;
    hideIconToggle.checked = result.hideIcon;
  });

  // Save and broadcast updates
  const saveSettings = () => {
    const settings = {
      fontFamily: fontFamilyInput.value.trim(),
      fontSize: fontSizeInput.value,
      hideSidebar: hideSidebarToggle.checked,
      hideComposer: hideComposerToggle.checked,
      mediaBlur: mediaBlurToggle.checked,
      hideMetrics: hideMetricsToggle.checked,
      hideIcon: hideIconToggle.checked
    };

    chrome.storage.sync.set(settings, () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && tabs[0].id) {
          // 由于 MV3 权限控制，没有 tabs 权限时 tab.url 会是 undefined 导致报错。
          // 我们直接向当前 active 的 Tab 发送消息配置，如果是 X 的页面 content script 就能接收并处理。
          chrome.tabs.sendMessage(tabs[0].id, { action: 'updateSettings', settings }, () => {
            // 捕获可能出现的接收端不存在的错误（即当前不在 X 页面时）
            if (chrome.runtime.lastError) {
              // 忽略错误
            }
          });
        }
      });
    });
  };

  fontFamilyInput.addEventListener('input', saveSettings);

  fontSizeInput.addEventListener('input', (e) => {
    fontSizeVal.textContent = e.target.value;
    saveSettings();
  });

  hideSidebarToggle.addEventListener('change', saveSettings);
  hideComposerToggle.addEventListener('change', saveSettings);
  mediaBlurToggle.addEventListener('change', saveSettings);
  hideMetricsToggle.addEventListener('change', saveSettings);
  hideIconToggle.addEventListener('change', saveSettings);
});
