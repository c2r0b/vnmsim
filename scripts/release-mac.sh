#!/bin/bash
# Builds the macOS app: build -> sign -> notarize -> staple -> DMG -> notarize the DMG.
# Runs on your Mac: the certificate and the notarization password never go to GitHub.
#
#   scripts/release-mac.sh              build and verify, DMG in dist/
#   scripts/release-mac.sh --publish    the same, then attach the DMG to the GitHub
#                                       release vnmsim-v<version> (created as a
#                                       draft if tauri.yml has not made it yet)
#
# Needs scripts/release.env (copy scripts/release.env.example).
#
# Output:
#   dist/VNMSim-macOS.dmg   universal (Apple silicon + Intel), signed, notarized, stapled.
#                           The fixed name is what the website links to:
#                           https://github.com/c2r0b/vnmsim/releases/latest/download/VNMSim-macOS.dmg
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"

PUBLISH=0
case "${1:-}" in
  "") ;;
  --publish) PUBLISH=1 ;;
  *) sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'; exit 64 ;;
esac

step() { printf '\n==> %s\n' "$1"; }
fail() { printf 'error: %s\n' "$1" >&2; exit 1; }

[[ -f scripts/release.env ]] || fail "scripts/release.env is missing. Copy scripts/release.env.example and fill it in."
# shellcheck disable=SC1091
source scripts/release.env
: "${TEAM_ID:?set TEAM_ID in scripts/release.env}"
: "${SIGNING_IDENTITY:?set SIGNING_IDENTITY in scripts/release.env}"
: "${NOTARY_PROFILE:?set NOTARY_PROFILE in scripts/release.env}"

for tool in pnpm cargo rustup wasm-pack codesign hdiutil ditto xcrun spctl; do
  command -v "$tool" > /dev/null || fail "$tool is not installed."
done
security find-identity -v -p codesigning | grep -q -F "$SIGNING_IDENTITY" \
  || fail "the certificate \"$SIGNING_IDENTITY\" is not in the keychain."
xcrun notarytool history --keychain-profile "$NOTARY_PROFILE" > /dev/null 2>&1 \
  || fail "the notarytool profile \"$NOTARY_PROFILE\" does not work. Create it with: xcrun notarytool store-credentials $NOTARY_PROFILE"

VERSION="$(node -p "require('./package.json').version")"
TAG="vnmsim-v$VERSION"
PRODUCT="Von Neumann Simulator"
BUNDLE_DIR="$ROOT/src-tauri/target/universal-apple-darwin/release/bundle/macos"
APP="$BUNDLE_DIR/$PRODUCT.app"
WORK="$ROOT/build/release-mac"
DIST="$ROOT/dist"
DMG="$DIST/VNMSim-macOS.dmg"
NOTARIZE_ZIP="$WORK/app.zip"

if [[ "$PUBLISH" == 1 ]]; then
  command -v gh > /dev/null || fail "gh is not installed."
  [[ -z "$(git status --porcelain)" ]] || fail "commit or stash your changes first: a release is built from a clean commit"
fi

step "Building $PRODUCT $VERSION (universal)"
rustup target add aarch64-apple-darwin x86_64-apple-darwin wasm32-unknown-unknown
pnpm install
pnpm run build:wasm
# Tauri signs the app with the Hardened Runtime when this is set. It does not
# notarize: that is done below, so the ticket can be stapled to both the app
# and the DMG.
export APPLE_SIGNING_IDENTITY="$SIGNING_IDENTITY"
export APPLE_TEAM_ID="$TEAM_ID"
pnpm tauri build --target universal-apple-darwin --bundles app

[[ -d "$APP" ]] || fail "the build did not produce $APP"
step "Checking the signature"
codesign --verify --deep --strict --verbose=2 "$APP"
SIGNED="$(codesign -dvv "$APP" 2>&1)"
grep -q "TeamIdentifier=$TEAM_ID" <<< "$SIGNED" || fail "the app is not signed by team $TEAM_ID"
grep -q "flags=.*runtime" <<< "$SIGNED" || fail "the app is signed without the Hardened Runtime, notarization would refuse it"
lipo -archs "$APP/Contents/MacOS/"* | tr '\n' ' ' | grep -q "x86_64" || fail "the app is not universal"

rm -rf "$WORK"; mkdir -p "$WORK" "$DIST"

step "Notarizing the app (a few minutes)"
ditto -c -k --keepParent "$APP" "$NOTARIZE_ZIP"
xcrun notarytool submit "$NOTARIZE_ZIP" --keychain-profile "$NOTARY_PROFILE" --wait
xcrun stapler staple "$APP"
xcrun stapler validate "$APP"

step "Making the disk image"
STAGE="$WORK/dmg"
mkdir -p "$STAGE"
ditto "$APP" "$STAGE/$PRODUCT.app"
ln -s /Applications "$STAGE/Applications"
rm -f "$DMG"
hdiutil create -volname "$PRODUCT" -srcfolder "$STAGE" -fs HFS+ -format UDZO -ov "$DMG" > /dev/null
codesign --force --sign "$SIGNING_IDENTITY" --timestamp "$DMG"

step "Notarizing the disk image"
xcrun notarytool submit "$DMG" --keychain-profile "$NOTARY_PROFILE" --wait
xcrun stapler staple "$DMG"
xcrun stapler validate "$DMG"

step "Gatekeeper check"
ASSESS="$(spctl --assess --type open --context context:primary-signature -v "$DMG" 2>&1 || true)"
echo "$ASSESS"
[[ "$ASSESS" == *"source=Notarized Developer ID"* ]] || fail "Gatekeeper does not accept the DMG as notarized."
echo "Done: $DMG"

if [[ "$PUBLISH" == 1 ]]; then
  step "Attaching the DMG to $TAG"
  if ! gh release view "$TAG" > /dev/null 2>&1; then
    gh release create "$TAG" --draft --title "VNMSim v$VERSION" \
      --notes "See the assets to download this version and install."
  fi
  gh release upload "$TAG" "$DMG" --clobber
  echo "Attached. Publish the release on GitHub when the Windows and Linux files are there too."
fi
