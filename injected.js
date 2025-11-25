// Injected script that runs in the page context (not the extension context)
// This allows us to modify YouTube's native JavaScript objects

(function() {
  'use strict';

  console.log('YouTube Ad Blocker: Injected script loaded');

  // Override Object.defineProperty to prevent ad blocker detection
  const originalDefineProperty = Object.defineProperty;
  Object.defineProperty = function(obj, prop, descriptor) {
    if (prop === 'adBlockEnabled' || prop === 'adBlock') {
      return obj;
    }
    return originalDefineProperty(obj, prop, descriptor);
  };

  // Note: We don't override fetch() or XMLHttpRequest() because it can interfere 
  // with legitimate video requests. Instead, we rely on Chrome's declarativeNetRequest 
  // API in the background script for network-level blocking.

  // Remove ads from player config
  function cleanPlayerConfig(config) {
    if (!config) return config;
    
    try {
      if (config.args) {
        config.args.raw_player_response = config.args.raw_player_response || {};
        if (config.args.raw_player_response.adPlacements) {
          config.args.raw_player_response.adPlacements = [];
        }
        if (config.args.raw_player_response.playerAds) {
          config.args.raw_player_response.playerAds = [];
        }
      }
    } catch (e) {
      console.log('Error cleaning player config:', e);
    }
    
    return config;
  }

  // Intercept player configuration
  let originalParse = JSON.parse;
  JSON.parse = function(text) {
    const result = originalParse(text);
    
    if (result && typeof result === 'object') {
      // Clean player response
      if (result.adPlacements) {
        result.adPlacements = [];
      }
      if (result.playerAds) {
        result.playerAds = [];
      }
      if (result.adSlots) {
        result.adSlots = [];
      }
      if (result.playerResponse) {
        if (result.playerResponse.adPlacements) {
          result.playerResponse.adPlacements = [];
        }
        if (result.playerResponse.playerAds) {
          result.playerResponse.playerAds = [];
        }
      }
    }
    
    return result;
  };

  // Prevent ad container creation
  const originalCreateElement = document.createElement;
  document.createElement = function(tagName) {
    const element = originalCreateElement.call(document, tagName);
    
    // Block creation of ad-related iframes
    if (tagName.toLowerCase() === 'iframe') {
      const originalSetAttribute = element.setAttribute;
      element.setAttribute = function(name, value) {
        if (name === 'src' && (
          value.includes('doubleclick.net') ||
          value.includes('googlesyndication.com') ||
          value.includes('/pagead/')
        )) {
          console.log('YouTube Ad Blocker: Blocked ad iframe');
          return;
        }
        return originalSetAttribute.call(this, name, value);
      };
    }
    
    return element;
  };

  // Block ad manager initialization
  window.google_ad_client = undefined;
  window.google_ad_output = undefined;
  
  // Prevent detection scripts
  const noop = () => {};
  const noopArray = () => [];
  
  Object.defineProperty(window, 'adsbygoogle', {
    get: () => [],
    set: noop
  });

  // Override player ads API
  if (window.ytplayer) {
    window.ytplayer.config = cleanPlayerConfig(window.ytplayer.config);
  }

  // Listen for ytInitialPlayerResponse
  let playerResponseDescriptor = Object.getOwnPropertyDescriptor(window, 'ytInitialPlayerResponse');
  if (playerResponseDescriptor && playerResponseDescriptor.value) {
    let cleanedResponse = playerResponseDescriptor.value;
    if (cleanedResponse.adPlacements) cleanedResponse.adPlacements = [];
    if (cleanedResponse.playerAds) cleanedResponse.playerAds = [];
    
    Object.defineProperty(window, 'ytInitialPlayerResponse', {
      get: () => cleanedResponse,
      set: (value) => {
        if (value.adPlacements) value.adPlacements = [];
        if (value.playerAds) value.playerAds = [];
        cleanedResponse = value;
      }
    });
  }

  console.log('YouTube Ad Blocker: Page context protection enabled');

})();
