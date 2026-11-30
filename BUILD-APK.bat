@echo off
setlocal EnableExtensions
cd /d "%~dp0"
set "PROJECT_DIR=%~dp0"
set "GRADLE_VERSION=9.6.0"
set "GRADLE_TOOLS=%PROJECT_DIR%.tools"
set "GRADLE_HOME=%GRADLE_TOOLS%\gradle-%GRADLE_VERSION%"
set "GRADLE_ZIP=%GRADLE_TOOLS%\gradle-%GRADLE_VERSION%-bin.zip"

echo.
echo  GOLD RUSH TYCOON - ANDROID APK BUILD
echo  ====================================
echo.

rem Use Android Studio's bundled Java runtime when JAVA_HOME is not set.
if not defined JAVA_HOME if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\java.exe" set "JAVA_HOME=%ProgramFiles%\Android\Android Studio\jbr"
if not defined JAVA_HOME if exist "%LOCALAPPDATA%\Programs\Android Studio\jbr\bin\java.exe" set "JAVA_HOME=%LOCALAPPDATA%\Programs\Android Studio\jbr"
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"
where java >nul 2>nul
if errorlevel 1 (
  echo ERROR: Java was not found.
  echo Install Android Studio, or install JDK 17 or newer and set JAVA_HOME.
  echo.
  pause
  exit /b 1
)

rem Detect the standard Android SDK location if no SDK variable is configured.
if not defined ANDROID_HOME if not defined ANDROID_SDK_ROOT if exist "%LOCALAPPDATA%\Android\Sdk\platforms\android-36\android.jar" set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if not defined ANDROID_HOME if defined ANDROID_SDK_ROOT set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
if not defined ANDROID_HOME (
  echo ERROR: Android SDK was not found.
  echo Install Android Studio, then install Android SDK Platform 36 and Build-Tools 36.0.0.
  echo The usual SDK folder is: %LOCALAPPDATA%\Android\Sdk
  echo.
  pause
  exit /b 1
)
if not exist "%ANDROID_HOME%\platforms\android-36\android.jar" (
  echo ERROR: Android SDK Platform 36 is missing.
  echo In Android Studio open Tools ^> SDK Manager ^> SDK Platforms and install Android 16 / API 36.
  echo.
  pause
  exit /b 1
)
if not exist "%ANDROID_HOME%\build-tools\36.0.0\aapt.exe" (
  echo ERROR: Android SDK Build-Tools 36.0.0 is missing.
  echo In Android Studio open Tools ^> SDK Manager ^> SDK Tools and install Android SDK Build-Tools 36.0.0.
  echo.
  pause
  exit /b 1
)

rem Bootstrap the exact Gradle version required by Android Gradle Plugin 9.5.0.
if not exist "%GRADLE_HOME%\bin\gradle.bat" (
  echo Downloading Gradle %GRADLE_VERSION% - this is a one-time download...
  if not exist "%GRADLE_TOOLS%" mkdir "%GRADLE_TOOLS%"
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; Invoke-WebRequest -Uri 'https://services.gradle.org/distributions/gradle-%GRADLE_VERSION%-bin.zip' -OutFile $env:GRADLE_ZIP; Expand-Archive -LiteralPath $env:GRADLE_ZIP -DestinationPath $env:GRADLE_TOOLS -Force"
  if errorlevel 1 (
    echo ERROR: Gradle could not be downloaded or extracted.
    echo Check your internet connection and try again.
    echo.
    pause
    exit /b 1
  )
)

if not exist "%GRADLE_HOME%\bin\gradle.bat" (
  echo ERROR: Gradle installation is incomplete: %GRADLE_HOME%
  pause
  exit /b 1
)

echo.
echo Building the debug APK. First build can take several minutes while Gradle downloads Android dependencies.
echo.
call "%GRADLE_HOME%\bin\gradle.bat" --no-daemon assembleDebug
if errorlevel 1 (
  echo.
  echo BUILD FAILED. Read the error above. Check Java, SDK Platform 36 and Build-Tools 36.0.0.
  echo.
  pause
  exit /b 1
)

echo.
echo BUILD SUCCESSFUL!
echo APK: app\build\outputs\apk\debug\app-debug.apk
echo.
if exist "app\build\outputs\apk\debug\app-debug.apk" explorer "%PROJECT_DIR%app\build\outputs\apk\debug"
pause
