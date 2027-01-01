#!/bin/sh
# Takes the App Store screenshots: the app on a 6.3" and a 6.9" iPhone (App Store Connect's
# "medium" and "large display" iPhones with Dynamic Island) and a 13" iPad in the Simulator,
# started from a sample game in each state (Debug builds read it from HARMONIZE_DEMO).
# Writes AppStore/screenshots/<device>/*.png. Needs Xcode with those simulators installed.
# DEVICES="iPhone 17 Pro" ios/screenshots.sh takes just one device's set.
set -e
cd "$(dirname "$0")"
devices=${DEVICES:-"iPhone 17 Pro|iPhone 17 Pro Max|iPad Pro 13-inch (M5)"}
out=AppStore/screenshots
built=/tmp/harmonize-screenshots

xcodebuild -quiet -project Harmonize.xcodeproj -scheme Harmonize -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$built" build
app="$built/Build/Products/Debug-iphonesimulator/Harmonize.app"

player() { # name trees mountains fields buildings river islands animals spirit
  printf '{"name":"%s","trees":%s,"mountains":%s,"fields":%s,"buildings":%s,"river":%s,"islands":%s,"animals":%s,"spirit":%s,"cubes":null}' "$@"
}
players="$(player Brooke '[1,2,2]' '[1,1,2]' 2 2 6 3 '[5,11,16,9]' 14),$(player Sam '[2,1,1]' '[0,2,1]' 3 1 4 4 '[8,12,10]' 8),$(player Emma '[1,1,1]' '[1,1,1]' 2 0 5 5 '[7,7]' 10),$(player Mike '[0,2,3]' '[2,0,0]' 1 3 7 2 '[4,13,15,6,9]' 0)"
game() { # view active
  printf '{"view":"%s","count":4,"active":%s,"side":"A","spirits":true,"players":[%s]}' "$1" "$2" "$players"
}

echo "$devices" | tr '|' '\n' | while read -r device; do
  id=$(xcrun simctl list devices available | grep -F "    $device (" | head -1 | sed -E 's/.*\(([0-9A-F-]{36})\).*/\1/')
  [ -n "$id" ] || { echo "no simulator named $device" >&2; exit 1; }
  xcrun simctl boot "$id" 2>/dev/null || true
  xcrun simctl bootstatus "$id" -b >/dev/null
  xcrun simctl status_bar "$id" override --time 9:41 --dataNetwork wifi --wifiMode active --wifiBars 3 \
    --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
  xcrun simctl uninstall "$id" io.austinhansen.harmonize 2>/dev/null || true
  xcrun simctl install "$id" "$app"
  dir="$out/$(echo "$device" | tr -cd '[:alnum:]')"
  mkdir -p "$dir"
  shot() { # file view active
    xcrun simctl terminate "$id" io.austinhansen.harmonize 2>/dev/null || true
    SIMCTL_CHILD_HARMONIZE_DEMO="$(game "$2" "$3")" xcrun simctl launch "$id" io.austinhansen.harmonize >/dev/null
    sleep 5
    xcrun simctl io "$id" screenshot "$dir/$1.png" >/dev/null 2>&1
    echo "$dir/$1.png"
  }
  shot 1-scoring entry 0
  shot 2-results results 0
  shot 3-woodland entry 2
  shot 4-setup setup 0
  shot 5-pond entry 1
  xcrun simctl status_bar "$id" clear
done
