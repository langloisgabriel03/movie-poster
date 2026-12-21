# Movie posters on a Fire TV Stick

The TV screen and poster dashboard now live in the `party-cinema` repository:

- **TV screen:** https://tooning.co/tv/ (the address in this repository redirects there)
- **Dashboard:** https://tooning.co, profile nichon or gaybes, **Posters**

This repository holds the Fire TV app (`android/`, `kiosk.apk`).

## Updates
Screen and poster changes need nothing on the stick: the app is a window onto the website.
Only a change to the app itself needs a reinstall (uninstall first, then download `kiosk.apk` again).

## 4. Set up the Fire TV Stick

Use the free **Movie Posters** app in this repository: no watermark, no account.

Buy a stick that runs **Fire OS**. Vega OS sticks (such as the Fire TV Stick 4K Select) can't install it. Check under Settings → My Fire TV → About.

1. Install **Downloader** from the Amazon Appstore.
2. Settings → My Fire TV → Developer options → allow installs from unknown apps for Downloader. If Developer options is hidden, open About and press the centre button on the device name seven times.
3. In Downloader, enter `langloisgabriel03.github.io/movie-poster/kiosk.apk`, then Install.
4. Open **Movie Posters** once.
5. Fire TV Settings → Display & Sounds → Screensaver → Start time → **Never**.
6. **Unplug the stick and plug it back in** to test.

### If it doesn't start by itself
Fire OS 8 can block apps from opening at boot. From a computer with `adb` (turn on ADB debugging on the stick first):
```
adb connect STICK_IP:5555
adb shell appops set io.github.movieposter SYSTEM_ALERT_WINDOW allow
```
Unplug and test again, then turn ADB debugging off.

Fire TV has no true lock: someone with the remote can still press Home.

## Notes
- The repository and site are public, so anyone with the link can see the posters. Publishing still needs your token.
- Only show posters you have the right to display.
