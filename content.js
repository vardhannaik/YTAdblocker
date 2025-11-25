// Content script that runs on YouTube pages

(function() {
  'use strict';

  // Inject our script into the page context
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('injected.js');
  script.onload = function() {
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);

  // Check if video is playing an ad
  function isVideoAd() {
    const adIndicators = [
      '.ad-showing',
      '.ytp-ad-player-overlay',
      '.video-ads',
      '.ytp-ad-text'
    ];
    
    return adIndicators.some(selector => document.querySelector(selector));
  }

  // Skip ads by clicking skip button
  function clickSkipButton() {
    const skipSelectors = [
      '.ytp-ad-skip-button',
      '.ytp-skip-ad-button',
      '.ytp-ad-skip-button-modern',
      '.ytp-ad-skip-button-container button'
    ];
    
    for (let selector of skipSelectors) {
      const skipButton = document.querySelector(selector);
      if (skipButton && skipButton.offsetParent !== null) {
        skipButton.click();
        console.log('YouTube Ad Blocker: Clicked skip button');
        return true;
      }
    }
    return false;
  }

  // Remove ad containers from DOM
  function removeAdElements() {
    const adSelectors = [
      '.ytp-ad-module',
      '.ytp-ad-overlay-container',
      '.ytp-ad-image-overlay',
      '.ytp-ad-text-overlay',
      'ytd-display-ad-renderer',
      'ytd-action-companion-ad-renderer',
      'ytd-promoted-sparkles-web-renderer',
      'ytd-compact-promoted-video-renderer',
      'ytd-promoted-video-renderer',
      '#masthead-ad',
      '.ytd-merch-shelf-renderer',
      'ytd-ad-slot-renderer',
      'yt-mealbar-promo-renderer',
      'ytd-banner-promo-renderer',
      'ytd-statement-banner-renderer',
      '#player-ads',
      '.video-ads'
    ];

    let removed = false;
    adSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => {
        if (el.parentNode) {
          el.remove();
          removed = true;
        }
      });
    });
    
    return removed;
  }

  // Speed through ads by manipulating video element
  function speedThroughAds() {
    const video = document.querySelector('video');
    if (video && isVideoAd()) {
      // Save original playback rate
      const originalRate = video.playbackRate;
      
      // Check if we can skip to the end
      if (video.duration && video.duration > 0 && video.duration < 999999) {
        // Fast forward to near the end
        video.currentTime = video.duration - 0.1;
        console.log('YouTube Ad Blocker: Skipped to end of ad');
      } else {
        // Speed up playback
        video.playbackRate = 16;
        video.muted = true;
      }
      
      // Restore normal playback rate after ad
      setTimeout(() => {
        if (!isVideoAd()) {
          video.playbackRate = 1;
          video.muted = false;
        }
      }, 100);
      
      return true;
    }
    return false;
  }

  // Remove "ad blocker detected" popup
  function removeAdBlockerWarning() {
    const warningSelectors = [
      'ytd-enforcement-message-view-model',
      'tp-yt-paper-dialog:has(#feedback)',
      '.style-scope.ytd-popup-container',
      'ytd-message-renderer'
    ];
    
    let removed = false;
    warningSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(popup => {
        // Check if it's actually an ad-blocker warning
        const text = popup.textContent.toLowerCase();
        if (text.includes('ad blocker') || text.includes('ad block') || 
            text.includes('ads are blocked') || text.includes('turn off')) {
          popup.remove();
          removed = true;
          console.log('YouTube Ad Blocker: Removed ad blocker warning');
        }
      });
    });

    // Remove backdrop
    const backdrop = document.querySelector('tp-yt-iron-overlay-backdrop');
    if (backdrop) {
      backdrop.remove();
    }

    // Re-enable page scrolling
    if (removed) {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    
    return removed;
  }

  // Hide ad elements with CSS
  function injectAdBlockCSS() {
    if (document.getElementById('yt-adblocker-css')) return;
    
    const style = document.createElement('style');
    style.id = 'yt-adblocker-css';
    style.textContent = `
      .video-ads,
      .ytp-ad-module,
      .ytp-ad-overlay-container,
      .ytp-ad-player-overlay,
      ytd-display-ad-renderer,
      ytd-promoted-sparkles-web-renderer,
      ytd-compact-promoted-video-renderer,
      ytd-promoted-video-renderer,
      #masthead-ad,
      ytd-ad-slot-renderer,
      yt-mealbar-promo-renderer {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        height: 0 !important;
        width: 0 !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Main processing function
  function processPage() {
    removeAdElements();
    removeAdBlockerWarning();
    clickSkipButton();
    speedThroughAds();
  }

  // Main observer to watch for changes
  const observer = new MutationObserver(() => {
    processPage();
  });

  // Start observing when DOM is ready
  function init() {
    if (!document.body) return;
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Inject CSS to hide ads
    injectAdBlockCSS();

    // Run initial cleanup
    processPage();

    console.log('YouTube Ad Blocker: Content script initialized');
  }

  // Wait for body to be available
  if (document.body) {
    init();
  } else {
    const bodyObserver = new MutationObserver(() => {
      if (document.body) {
        bodyObserver.disconnect();
        init();
      }
    });
    bodyObserver.observe(document.documentElement, { childList: true });
  }

  // Check periodically for ads
  setInterval(() => {
    if (isVideoAd()) {
      clickSkipButton();
      speedThroughAds();
    }
    removeAdBlockerWarning();
  }, 500);

})();
