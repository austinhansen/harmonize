# Harmonize for iPhone and iPad

The App Store version of Harmonize. It's the website's own screens (`static/`), bundled into a
small Swift app, with two differences:

- **Its own artwork.** The website uses the game's official art, which the App Store version
  can't: Apple rejects apps that use another company's artwork without written permission. The
  app has original pictures in the same files' places (`ios/art/`, drawn by `dev/art/`).
- **Totals are worked out on the device.** There's no server: the scoring rules,
  `src/scoring.rs`, are compiled to WebAssembly (`wasm/`), so the app works fully offline and the
  rules still exist once.

## Building

Needs Xcode, Rust (via rustup) and [XcodeGen](https://github.com/yonaskolb/XcodeGen)
(`brew install xcodegen`).

```sh
cd ios
xcodegen               # after changing project.yml; makes Harmonize.xcodeproj
open Harmonize.xcodeproj
```

Each build runs `build-web.sh` first, which puts the app's web content together in
`ios/build/Web`: the page and code from `static/`, the art from `ios/art/`, and the scoring rules
built from `wasm/`. Changes to the website show up in the app on the next build.

UI tests (scoring without a server, and keeping the game when the app is reopened):

```sh
xcodebuild test -project Harmonize.xcodeproj -scheme Harmonize \
  -destination 'platform=iOS Simulator,name=iPhone 17 Pro Max'
```

Debug builds start from a saved game given in the `HARMONIZE_DEMO` environment variable (the
page's localStorage JSON), and forward the page's errors to Xcode's console.

## Regenerating pictures

| What | Made by | From |
| --- | --- | --- |
| `ios/art/*.webp` (landscapes, cards) | `dev/art/build.sh` | `dev/art/draw.mjs` |
| App icon, launch-screen picture | `ios/make-assets.sh` | `dev/icons/full.svg`, the loading screen in `static/index.html` |
| `AppStore/screenshots/` | `ios/screenshots.sh` | the app in the Simulator, with a sample game |
| `AppStore/header.png`, `search.png` | `dev/art/store.sh` | the savanna art with the four animals |

## Submitting to the App Store

What's ready:

- App ID `io.austinhansen.harmonize`, version 1.0.0 (build 1), iPhone and iPad, iOS 17 and up.
- App icon, launch screen, privacy manifest (`PrivacyInfo.xcprivacy`: collects nothing, no
  tracking), and the export-compliance answer (`ITSAppUsesNonExemptEncryption` = NO) in
  Info.plist, so uploads skip that question.
- Listing text in `AppStore/metadata/` (laid out for `fastlane deliver`, or to copy in by hand):
  name, subtitle, description, keywords, promotional text, URLs, categories, copyright and
  notes for the reviewer.
- Screenshots in `AppStore/screenshots/`, one folder per App Store Connect slot:
  `iPhone17Pro` (1206×2622) for "iPhone with Dynamic Island (medium display)", the required
  iPhone set; `iPhone17ProMax` (1320×2868) for the optional "large display"; and
  `iPadPro13inchM5` (2064×2752) for "iPad 13" display". The "iPhone Duo" slot needs an iOS 27.1+
  simulator runtime, which isn't installed yet.
- Optional "Header and Search Results" images (iOS 27): `AppStore/header.png` (3840×1646) and
  `AppStore/search.png` (3840×2560), the animals kept inside Apple's safe area.
- Privacy policy and support: the public site in `site/`, published by GitHub Pages to
  https://harmonize.austinhansen.io (`/privacy`, `/#support`), linked from the listing.

What's left, in order:

1. **Signing.** In Xcode, select the Harmonize target → Signing & Capabilities → Team, and pick
   your team. (Or set `DEVELOPMENT_TEAM` in `project.yml` and run `xcodegen`.) Automatic signing
   registers the App ID.
2. **App Store Connect → Apps → +, New App.** Platform iOS; name "Harmonize Scorekeeper";
   language English (U.S.); bundle ID `io.austinhansen.harmonize`; SKU `harmonize`.
3. **Upload a build.** In Xcode choose Product → Archive (with "Any iOS Device" as the
   destination), then Distribute App → App Store Connect.
4. **Fill in the listing** from `AppStore/metadata/`, and upload the screenshots.
5. **App Privacy:** "Data Not Collected".
6. **Age rating:** answer "None"/"No" throughout, which gives 4+.
7. **Content rights:** the app doesn't contain third-party content (its art is original).
8. **Pricing:** free, or set a price, and choose the countries.
9. **Submit for review.**

### About the game's name

The app's name, icon and artwork don't use Harmonies or anything of Libellud's. The description
names the game once, to say which game the app scores, alongside a line that it's unofficial and
not endorsed by Libellud. Apple can still question that under its intellectual-property rule
(5.2.1); if it does, the answers are written permission from Libellud, or describing it without
the name.
