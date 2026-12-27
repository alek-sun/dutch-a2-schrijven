#!/bin/sh
# Builds "Письмо А2.app" in the project folder (macOS).
set -e
cd "$(dirname "$0")/.."
app="Письмо А2.app"
rm -rf "$app"
osacompile -o "$app" launcher/server.applescript
cp launcher/icon.icns "$app/Contents/Resources/applet.icns"
# The default script icon in the asset catalog would win over applet.icns.
rm -f "$app/Contents/Resources/Assets.car"
plutil -remove CFBundleIconName "$app/Contents/Info.plist" 2>/dev/null || true
xattr -cr "$app"
codesign --force --sign - "$app"
touch "$app"
echo "Built: $app"
