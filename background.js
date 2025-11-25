// Background service worker
// Ad blocking is now handled by declarativeNetRequest rules

chrome.runtime.onInstalled.addListener(() => {
  console.log('YouTube Ad Blocker: Extension installed and rules activated');
  
  // Enable the declarative net request rules
  chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: ['ruleset_1']
  }).catch(err => {
    console.log('Error enabling rules:', err);
  });
});

// Log when the service worker starts
console.log('YouTube Ad Blocker: Background service worker initialized');

// Keep service worker alive
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'ping') {
    sendResponse({ status: 'active' });
  }
  return true;
});
