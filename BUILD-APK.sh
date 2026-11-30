#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
GRADLE_VERSION=9.6.0
TOOLS_DIR="$PWD/.tools"
GRADLE_HOME="$TOOLS_DIR/gradle-$GRADLE_VERSION"
GRADLE_ZIP="$TOOLS_DIR/gradle-$GRADLE_VERSION-bin.zip"

if [ -z "${JAVA_HOME:-}" ]; then
  for candidate in /opt/android-studio/jbr "$HOME/android-studio/jbr" "$HOME/Android/Android Studio/jbr"; do
    if [ -x "$candidate/bin/java" ]; then JAVA_HOME="$candidate"; export JAVA_HOME; break; fi
  done
fi
if ! command -v java >/dev/null 2>&1 && [ -z "${JAVA_HOME:-}" ]; then
  echo "Java was not found. Install Android Studio or JDK 17+ and set JAVA_HOME." >&2
  exit 1
fi

SDK_PATH="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
if [ ! -f "$SDK_PATH/platforms/android-36/android.jar" ]; then
  echo "Android SDK Platform 36 is missing. Install it through Android Studio SDK Manager." >&2
  exit 1
fi
if [ ! -x "$SDK_PATH/build-tools/36.0.0/aapt" ]; then
  echo "Android SDK Build-Tools 36.0.0 is missing. Install it through Android Studio SDK Manager." >&2
  exit 1
fi

if [ ! -x "$GRADLE_HOME/bin/gradle" ]; then
  mkdir -p "$TOOLS_DIR"
  echo "Downloading Gradle $GRADLE_VERSION (one-time download)..."
  curl -fL "https://services.gradle.org/distributions/gradle-$GRADLE_VERSION-bin.zip" -o "$GRADLE_ZIP"
  unzip -oq "$GRADLE_ZIP" -d "$TOOLS_DIR"
fi

"$GRADLE_HOME/bin/gradle" --no-daemon assembleDebug
printf '\nAPK created at: app/build/outputs/apk/debug/app-debug.apk\n'
