// TabWise - popup.js

document.getElementById('open-dashboard').addEventListener('click', function() {
  chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
  window.close();
});

document.getElementById('save-current').addEventListener('click', function() {
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    var tab = tabs[0];
    if (!tab || !tab.url) return;

    chrome.storage.local.get('tabwiseData', function(res) {
      var data = res.tabwiseData;
      if (!data || !data.spaces || data.spaces.length === 0) {
        // No data yet — open dashboard
        chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
        window.close();
        return;
      }

      // Find or create "Quick Saves" collection in active space
      var spaceId = data.activeSpaceId || data.spaces[0].id;
      var col = data.collections.find(function(c) {
        return c.name === 'Quick Saves' && c.spaceId === spaceId;
      });

      if (!col) {
        col = {
          id: 'c' + Date.now(),
          spaceId: spaceId,
          emoji: '\uD83D\uDCCC',
          name: 'Quick Saves',
          links: []
        };
        data.collections.push(col);
      }

      // Avoid duplicates
      var alreadySaved = col.links.some(function(l) { return l.url === tab.url; });
      if (!alreadySaved) {
        col.links.push({
          id: 'l' + Date.now(),
          url: tab.url,
          title: tab.title || tab.url
        });
      }

      chrome.storage.local.set({ tabwiseData: data }, function() {
        var label = document.querySelector('#save-current .action-label');
        label.textContent = alreadySaved ? 'Already saved!' : '\u2713 Saved!';
        document.getElementById('save-current').classList.add('saved-msg');
        setTimeout(function() { window.close(); }, 900);
      });
    });
  });
});

document.getElementById('save-all').addEventListener('click', function() {
  chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
  window.close();
});

document.getElementById('new-collection').addEventListener('click', function() {
  chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
  window.close();
});
