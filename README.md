# Kodi Now Showing

<p align="center">
  <a href="https://buymeacoffee.com/rusty4" target="_blank">
    <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="50">
  </a>
</p>

> **⚠️ This card has been superseded by [now-showing-ha](https://github.com/rusty4444/now-showing-ha)** — a unified HA App that supports Plex, Kodi, Jellyfin, and Emby in one package, with new themed accents, lots of upgrades, no code setup, and a full visual editor. This repo will remain available but will not receive new features.

---

A full-screen cinema marquee display for Home Assistant that shows what's currently playing on Kodi. Designed for wall-mounted tablets using Fully Kiosk Browser.

Features animated chase bulb lights, a red curtain banner, poster art with title overlays, and automatic switching between your dashboard and the Now Showing page.

![Platform](https://img.shields.io/badge/Platform-Home_Assistant-blue)

<p align="center">
  <img src="screenshots/now-showing.jpg" alt="Now Showing Marquee" width="300">
  &nbsp;&nbsp;
  <img src="screenshots/info-overlay.jpg" alt="Tap for Info Overlay" width="300">
</p>

<p align="center">
  <img src="screenshots/landscape-mode.jpg" alt="Landscape Mode with Blurred Background" width="620">
</p>

## Features

- Cinema-style marquee with animated chase bulb lights around the border
- Red curtain banner with "NOW SHOWING" text
- Full-bleed poster art from the currently playing media
- Title, episode info (for TV), and playback state overlays
- **Tap for info** — tap the poster to see media type, content rating, duration, and player details
- **Landscape mode** — optional flag to fit the entire poster on widescreen displays
- Filters to a specific Kodi `media_player` entity so only your playback shows up
- Idle state when nothing is playing
- Optional automation to switch a Fully Kiosk Browser tablet between your dashboard and the Now Showing page

---

## What You Need

- **Home Assistant** with the [Kodi integration](https://www.home-assistant.io/integrations/kodi/) configured
- **Kodi** with the web interface enabled (see below)
- **Fully Kiosk Browser** (optional) — for automatic switching between your dashboard and the Now Showing page

---

## Files

| File | Description |
|------|-------------|
| `www/now_showing.html` | The full-screen marquee page |
| `automations/kodi_now_showing_display.yaml` | Automation to auto-switch a tablet when playback starts/stops |

---

## Setup

**Step 1 — Copy the file**

Place `www/now_showing.html` into your Home Assistant `www` directory:

```
<config>/www/now_showing.html
```

You can do this via the **File Editor** add-on, **Samba**, **SSH**, or the **VS Code** add-on.

**Step 2 — Configure your settings**

Open `now_showing.html` and set your Kodi entity near the top of the `<script>` section:

```javascript
const KODI_ENTITY = 'media_player.kodi';    // Your Kodi media_player entity ID
```

Your Home Assistant URL and long-lived access token are passed in the page address rather than edited into the file. Put them after a `#` so the browser keeps them on the device and never sends them to the server or its logs:

```
http://YOUR_HA_IP:8123/local/now_showing.html#ha_url=http://YOUR_HA_IP:8123&token=YOUR_LONG_LIVED_ACCESS_TOKEN
```

`ha_url` is optional when the page is served by the same Home Assistant instance. The older `?ha_url=...&token=...` form still works, but anything after `?` can end up in server logs and browser history, so the `#` form is safer.

To create a long-lived access token:
1. Go to your HA profile (click your name in the sidebar)
2. Scroll to "Long-Lived Access Tokens"
3. Click "Create Token", give it a name, and copy the token

**Step 3 — Open it**

Open the address from Step 2 in a browser to test it. If Kodi is playing something, you should see the poster appear.

**Step 4 (Optional) — Set up the automation**

If you want a Fully Kiosk Browser tablet to automatically switch to the Now Showing page when playback starts:

1. Copy the contents of `automations/kodi_now_showing_display.yaml` into your `automations.yaml` file, or recreate it through the HA UI
2. Update the following values in the automation:

| What to change | Where in the file | How to find yours |
|---|---|---|
| **Kodi entity** | `entity_id: media_player.kodi` (appears in triggers and conditions) | Go to **Developer Tools → States**, search for your Kodi player. Look for a `media_player.*` entity whose state changes to `playing` when Kodi plays something. |
| **Fully Kiosk device ID** | `device_id: YOUR_FULLY_KIOSK_DEVICE_ID` (appears 2 times) | Go to **Settings → Devices**, find your Fully Kiosk tablet, and copy the device ID from the URL (the long string after `/device/`). |
| **Now Showing URL** | `url:` in the first action | Change to the address from Step 2, including your `#ha_url=...&token=...` part |
| **Dashboard URL** | `url:` in the second action | Change to the URL of the dashboard you want to return to after playback stops (e.g., `http://YOUR_HA_IP:8123/lovelace/0`). |

---

## How It Works

- Polls Home Assistant's API every 5 seconds for the Kodi `media_player` entity state
- Displays the current media's poster art as a full-bleed background
- Shows title, episode info (for TV), and playback state
- When nothing is playing, shows an idle "Waiting for playback" state
- The automation triggers when the Kodi `media_player` state changes to `playing`, `idle`, or `off` — it waits 5 seconds then loads the Now Showing page, or waits 10 seconds after playback stops to return to your dashboard

---

## Tap for Info

Tap anywhere on the poster while media is playing to show an info panel. It slides up from the bottom and shows:

- Title and episode info
- Media type (Movie / TV Series), content rating, and duration
- Player name

The panel auto-dismisses after 8 seconds, or tap again to close it.

---

## Customisation

| Setting | Where | Default |
|---------|-------|---------|
| Poll interval | `POLL_INTERVAL` in script | 5000ms (5 seconds) |
| Kodi entity | `KODI_ENTITY` in script | `media_player.kodi` |
| Landscape mode | `LANDSCAPE_MODE` in script | `false` (poster fills screen, may crop) |
| Marquee text size | `.marquee-text h1` font-size in CSS | `clamp(3.5rem, 10vw, 8rem)` |
| Bulb size | `.bulb` width/height in CSS | 28px |
| Bulb spacing | `spacing` in `createOuterBulbs()` | 42px |
| Chase animation speed | `setInterval(animateChase, ...)` | 500ms |

### Landscape Mode

If you're using a landscape/widescreen display instead of a portrait tablet, set `LANDSCAPE_MODE = true`. This fits the entire poster on screen with letterboxing (black bars) instead of cropping to fill.

---

## Troubleshooting

- **Blank poster**: Check that your HA token is valid and the Kodi `entity_picture` URLs are accessible from the device
- **Nothing showing while Kodi is playing**: Verify your `KODI_ENTITY` matches the entity ID in Developer Tools → States
- **Automation not triggering**: Confirm your Kodi `media_player` entity state changes correctly when playback starts/stops. Check **Developer Tools → States** to monitor state changes.

---

## Development

The page has no build step. Its small helper functions are tested with Node 20 or later:

```
node --test test/helpers.test.mjs
```

---

## Related

- [recently-added-media-card](https://github.com/rusty4444/recently-added-media-card) — a unified Lovelace card showing recently added media from Plex, Kodi, Jellyfin or Emby
- [coming-soon-card](https://github.com/rusty4444/coming-soon-card) — a companion card showing upcoming movies and TV episodes from Radarr, Sonarr and Trakt
- [plex-now-showing](https://github.com/rusty4444/plex-now-showing) — the Plex version of this project
- [jellyfin-now-showing](https://github.com/rusty4444/jellyfin-now-showing) — the Jellyfin version of this project
- [emby-now-showing](https://github.com/rusty4444/emby-now-showing) — the Emby version of this project

---

## Credits

Built by Sam Russell — AI used in development.

---

## Disclaimer

This software is provided "as is", without warranty of any kind, express or implied, including but not limited to the warranties of merchantability, fitness for a particular purpose and noninfringement. In no event shall the authors or copyright holders be liable for any claim, damages or other liability, whether in an action of contract, tort or otherwise, arising from, out of or in connection with the software or the use or other dealings in the software.
