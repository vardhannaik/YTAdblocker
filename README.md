# YouTube Ad Blocker Chrome Extension

A Chrome extension that blocks YouTube ads and prevents YouTube from detecting ad-blocking software.

## Features

- **Blocks video ads** - Prevents pre-roll, mid-roll, and post-roll video ads
- **Removes display ads** - Removes banner ads and promoted content from YouTube pages
- **Auto-skip ads** - Automatically clicks the "Skip Ad" button when available
- **Fast-forwards through ads** - Speeds up any ads that can't be skipped
- **Prevents detection** - Bypasses YouTube's ad-blocker detection to prevent warnings
- **Removes ad-blocker warnings** - Automatically removes any popups about ad-blockers

## Installation

### Method 1: Load as Unpacked Extension (Developer Mode)

1. Download or clone all the extension files to a folder on your computer
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" by toggling the switch in the top-right corner
4. Click "Load unpacked"
5. Select the folder containing the extension files
6. The extension should now appear in your extensions list and be active

### Method 2: Pack and Install

1. In Chrome, go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Pack extension"
4. Select the extension folder and pack it
5. Install the resulting .crx file

## Files Included

- `manifest.json` - Extension configuration
- `background.js` - Service worker that blocks ad requests at the network level
- `content.js` - Script that manipulates the YouTube page DOM
- `injected.js` - Script that runs in the page context to bypass detection
- `icon16.png`, `icon48.png`, `icon128.png` - Extension icons
- `README.md` - This file

## How It Works

The extension uses multiple layers of ad-blocking:

1. **Network Level**: Blocks requests to known ad domains and ad-related URLs (never blocks actual video streams)
2. **DOM Level**: Removes ad elements from the page as they appear
3. **Video Level**: Automatically skips ads and speeds through unskippable ads
4. **Detection Prevention**: Overrides JavaScript functions to prevent YouTube from detecting the ad blocker
5. **Warning Removal**: Removes any popups or warnings about ad-blocking

**Important**: The extension is carefully designed to never interfere with actual video playback from googlevideo.com servers.

## Privacy

This extension:
- Does not collect any user data
- Does not track your browsing
- Only runs on YouTube domains
- All processing happens locally in your browser

## Troubleshooting

**Ads still showing:**
- Make sure the extension is enabled in `chrome://extensions/`
- Try refreshing the YouTube page
- Check if another extension might be interfering

**Ad-blocker warning still appears:**
- Refresh the page after the warning appears
- The extension should remove it automatically
- Make sure JavaScript is enabled for YouTube

**Extension not loading:**
- Check that all files are in the same folder
- Verify Developer mode is enabled
- Check the browser console for any error messages

## Notes

- YouTube frequently updates their ad delivery system, so the extension may need updates
- Some ads might still appear briefly before being blocked
- This extension is for educational purposes

## Limitations

- YouTube may occasionally update their ad delivery methods, requiring extension updates
- Some experimental ad formats might not be caught immediately
- The extension cannot block ads in the YouTube mobile app

## Legal Disclaimer

This extension is provided for educational purposes. Users are responsible for complying with YouTube's Terms of Service and applicable laws in their jurisdiction.

## Support

If you encounter issues:
1. Try disabling other extensions to check for conflicts
2. Clear your browser cache and cookies
3. Make sure you're using the latest version of Chrome
4. Check the browser console (F12) for error messages
