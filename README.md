\# SteamDB Custom Ownership Toggle



A lightweight Manifest V3 Chrome extension that adds inline ownership toggle buttons to games and DLCs on \[SteamDB](https://steamdb.info).



Useful for tracking titles you own on other storefronts (GOG, Epic, console, physical) or custom DLC setups directly inside SteamDB's tables and app pages without external syncing or account scans.



\## Features



\- \*\*Inline Toggle Buttons:\*\* Adds a compact `+ Own` / `✓ Owned` / `✕ Unowned` button to game rows, DLC lists, search results, charts, and individual `/app/` pages.

\- \*\*Native SteamDB Styling:\*\* Matches SteamDB's native `#5bb749` owned row indicator and automatically detects titles already marked as owned on your Steam account.

\- \*\*Three-State Override:\*\*

&#x20; - `+ Own` — Default unowned state

&#x20; - `✓ Owned` — Highlights the row as owned

&#x20; - `✕ Unowned` — Strips the owned highlight for titles you want hidden

\- \*\*Zero Overhead:\*\* Uses a debounced `MutationObserver` that disconnects during DOM updates so dynamic table pagination stays smooth with near-zero CPU usage.

\- \*\*Persistent Local Sync:\*\* Saves overrides in `chrome.storage.local` and updates live across all open SteamDB tabs.



\## Installation (Load Unpacked)



1\. Click \*\*Code → Download ZIP\*\* on this page and extract the folder (or run `git clone https://github.com/Zemoo542/SteamDB-Own-Toggle.git`).

2\. Open Chrome (or Brave, Edge, Vivaldi) and go to `chrome://extensions`.

3\. Enable \*\*Developer mode\*\* in the top-right corner.

4\. Click \*\*Load unpacked\*\* and select the extracted folder.

5\. Open or refresh any page on `steamdb.info`.



\## Project Files



\- `manifest.json` — Manifest V3 configuration and content script rules for `\*://steamdb.info/\*`.

\- `content.js` — DOM injection, ownership state cycling, and `chrome.storage.local` sync logic.

\- `styles.css` — Styling for the inline toggle badge and row highlight overrides.



\## License



MIT

