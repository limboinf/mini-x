document.addEventListener('DOMContentLoaded', () => {
  const fontFamilyInput = document.getElementById('font-family');
  const fontSizeInput = document.getElementById('font-size');
  const fontSizeVal = document.getElementById('font-size-val');
  const hideSidebarToggle = document.getElementById('hide-sidebar');
  const hideComposerToggle = document.getElementById('hide-composer');

  // Load saved settings
  chrome.storage.sync.get({
    fontFamily: '',
    fontSize: '15',
    hideSidebar: true,
    hideComposer: true
  }, (result) => {
    fontFamilyInput.value = result.fontFamily;
    fontSizeInput.value = result.fontSize;
    fontSizeVal.textContent = result.fontSize;
    hideSidebarToggle.checked = result.hideSidebar;
    hideComposerToggle.checked = result.hideComposer;
  });

  // Save and broadcast updates
  const saveSettings = () => {
    const settings = {
      fontFamily: fontFamilyInput.value.trim(),
      fontSize: fontSizeInput.value,
      hideSidebar: hideSidebarToggle.checked,
      hideComposer: hideComposerToggle.checked
    };

    chrome.storage.sync.set(settings, () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && (tabs[0].url.includes('x.com') || tabs[0].url.includes('twitter.com'))) {
          // Send message to active tab to update styles immediately
          chrome.tabs.sendMessage(tabs[0].id, { action: 'updateSettings', settings });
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
});
