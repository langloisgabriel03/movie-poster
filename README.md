# Movie posters on a Fire TV Stick

- **TV screen:** `https://langloisgabriel03.github.io/movie-poster/`
- **Dashboard:** `https://langloisgabriel03.github.io/movie-poster/admin.html`

## 1. Turn on GitHub Pages
Repository **Settings → Pages → Deploy from a branch**, pick the branch holding these files, folder `/ (root)`, Save.

## 2. Connect the dashboard (once, on your phone or computer)
1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new): only this repository, **Contents: Read and write**.
2. Open the dashboard, paste the token under **Connection**, and save.

## 3. Add posters
1. Shopify admin → **Content → Files** → upload the poster → copy link.
2. Paste the link in the dashboard, tick the posters to show, press **Publish to TV**.

The TV picks up changes in about 1–3 minutes. Delete the two demo posters when yours are in.

## 4. Set up the Fire TV Stick
Recommended app: **Fully Kiosk Browser** (free to try, shows a watermark; PLUS is a one-time licence per device).

Buy a stick that runs **Fire OS**. Vega OS sticks (such as the Fire TV Stick 4K Select) can't install this kind of app. Check under Settings → My Fire TV → About.

1. Install **Downloader** from the Amazon Appstore.
2. Settings → My Fire TV → Developer options → allow installs from unknown apps for Downloader. If Developer options is hidden, open About and press the centre button on the device name seven times.
3. In Downloader, go to `fully-kiosk.com` and install the Fire OS APK from the download page.
4. In Fully Kiosk: set **Start URL** to the TV screen link; enable **Keep Screen On** and, under Device Management, **Launch on Boot**.
5. Fire TV Settings → Display & Sounds → Screensaver → Start time → **Never**.
6. **Unplug the stick and plug it back in** to test.

### If it doesn't start by itself
Fire OS 8 can block apps from opening at boot. Either:
- From a computer with `adb` (turn on ADB debugging on the stick first):
  ```
  adb connect STICK_IP:5555
  adb shell appops set de.ozerov.fully SYSTEM_ALERT_WINDOW allow
  ```
  Then unplug and test again. Turn ADB debugging off afterwards.
- Or try the free **Launch on Boot** app and select Fully Kiosk in it.

Fire TV has no true lock: someone with the remote can still press Home.

## Notes
- The repository and site are public, so anyone with the link can see the posters. Publishing still needs your token.
- Only show posters you have the right to display.
