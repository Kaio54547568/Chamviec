<#
.SYNOPSIS
    Build script for CHẠM VIỆC native Android Capacitor app (.apk / .aab) on Windows.

.DESCRIPTION
    Configures JDK 21 (required by Capacitor 7 / Gradle 8.11.1, avoiding machine default JDK 23
    incompatibilities) and ANDROID_HOME, builds the Capacitor web bundle (`npm run build:capacitor`),
    syncs web assets & native plugins (`npx cap sync android`), optionally loads or securely prompts
    for upload keystore credentials (never persisted to disk), invokes Gradle Wrapper in android/,
    prints output artifact paths & sizes, and optionally prints the keystore SHA-256 fingerprint.

.EXAMPLE
    .\scripts\build-android.ps1 -Mode debug

.EXAMPLE
    .\scripts\build-android.ps1 -Mode release

.EXAMPLE
    .\scripts\build-android.ps1 -Mode release -PrintSha256

.EXAMPLE
    .\scripts\build-android.ps1 -Mode release -Unsigned

.EXAMPLE
    .\scripts\build-android.ps1 -Mode release -AlsoApk
#>
[CmdletBinding()]
param(
    [ValidateSet('debug', 'release')]
    [string]$Mode = 'debug',

    [string]$KeystorePath = $(
        if ($env:CHAMVIEC_KEYSTORE_PATH) {
            $env:CHAMVIEC_KEYSTORE_PATH
        } elseif (Test-Path -LiteralPath 'C:\Users\ADMIN\Documents\Signings\Pixelbound-Signing\pixelbound-upload.jks') {
            'C:\Users\ADMIN\Documents\Signings\Pixelbound-Signing\pixelbound-upload.jks'
        } else {
            'C:\Users\ADMIN\Documents\Pixelbound-Signing\pixelbound-upload.jks'
        }
    ),

    [string]$KeyAlias = $env:CHAMVIEC_KEY_ALIAS,

    [switch]$Unsigned,

    [switch]$AlsoApk,

    [switch]$PrintSha256,

    [switch]$SkipWebBuild
)

$ErrorActionPreference = 'Stop'

function ConvertFrom-SecureStringPlain {
    param([Parameter(Mandatory = $true)][System.Security.SecureString]$SecureValue)
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecureValue)
    try {
        return [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
    } finally {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
}

function Read-KeystoreProperties {
    param([string]$Path)
    $map = @{}
    if (-not (Test-Path -LiteralPath $Path)) {
        return $map
    }
    foreach ($line in Get-Content -LiteralPath $Path) {
        $trimmed = $line.Trim()
        if ($trimmed -eq '' -or $trimmed.StartsWith('#')) { continue }
        $idx = $trimmed.IndexOf('=')
        if ($idx -gt 0) {
            $k = $trimmed.Substring(0, $idx).Trim()
            $v = $trimmed.Substring($idx + 1).Trim()
            $map[$k] = $v
        }
    }
    return $map
}

function Format-FileSize {
    param([long]$Bytes)
    if ($Bytes -ge 1MB) {
        return ('{0:N2} MB ({1:N0} bytes)' -f ($Bytes / 1MB), $Bytes)
    }
    return ('{0:N1} KB ({1:N0} bytes)' -f ($Bytes / 1KB), $Bytes)
}

function Resolve-Jdk21Home {
    $candidates = @()
    if ($env:CHAMVIEC_JDK_HOME) {
        $candidates += $env:CHAMVIEC_JDK_HOME
    }
    $candidates += @(
        'C:\Users\ADMIN\.jdks\jbr-21.0.11'
    )
    if ($env:USERPROFILE) {
        $userJdksDir = Join-Path $env:USERPROFILE '.jdks'
        if (Test-Path -LiteralPath $userJdksDir) {
            Get-ChildItem -LiteralPath $userJdksDir -Directory -ErrorAction SilentlyContinue |
                Where-Object { $_.Name -match '21' } |
                ForEach-Object { $candidates += $_.FullName }
        }
    }
    foreach ($root in @('C:\Program Files\Microsoft', 'C:\Program Files\Eclipse Adoptium', 'C:\Program Files\Java')) {
        if (Test-Path -LiteralPath $root) {
            Get-ChildItem -LiteralPath $root -Directory -ErrorAction SilentlyContinue |
                Where-Object { $_.Name -match 'jdk-?21' } |
                ForEach-Object { $candidates += $_.FullName }
        }
    }

    foreach ($dir in ($candidates | Select-Object -Unique)) {
        $javacPath = Join-Path $dir 'bin\javac.exe'
        if (Test-Path -LiteralPath $javacPath) {
            return $dir
        }
    }

    if ($env:JAVA_HOME -and (Test-Path -LiteralPath (Join-Path $env:JAVA_HOME 'bin\javac.exe'))) {
        return $env:JAVA_HOME
    }

    throw "JDK 21 not found (required by Capacitor 7 / Gradle 8.11.1). Install JDK 21 or set CHAMVIEC_JDK_HOME."
}

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$androidDir = Join-Path $repoRoot 'android'
$gradlew = Join-Path $androidDir 'gradlew.bat'
$keystorePropsPath = Join-Path $androidDir 'keystore.properties'

if (-not (Test-Path -LiteralPath $gradlew)) {
    throw "Gradle wrapper not found at: $gradlew"
}

# 1. Configure JDK 21 explicitly (Capacitor 7 requires JavaVersion.VERSION_21; avoids machine default JDK 23 incompatibilities)
$env:JAVA_HOME = Resolve-Jdk21Home
$env:PATH = "$(Join-Path $env:JAVA_HOME 'bin');$env:PATH"

# 2. Configure ANDROID_HOME explicitly
$preferredSdk = 'C:\Users\ADMIN\AppData\Local\Android\Sdk'
if (Test-Path -LiteralPath $preferredSdk) {
    $env:ANDROID_HOME = $preferredSdk
} elseif ($env:LOCALAPPDATA -and (Test-Path -LiteralPath (Join-Path $env:LOCALAPPDATA 'Android\Sdk'))) {
    $env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
} elseif (-not $env:ANDROID_HOME -or -not (Test-Path -LiteralPath $env:ANDROID_HOME)) {
    throw "Android SDK not found at '$preferredSdk'. Please install Android SDK or set ANDROID_HOME."
}
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME

Write-Host '=== CHẠM VIỆC Android Capacitor Build ===' -ForegroundColor Cyan
Write-Host "Mode         : $Mode"
Write-Host "Project      : $androidDir"
Write-Host "JAVA_HOME    : $env:JAVA_HOME"
Write-Host "ANDROID_HOME : $env:ANDROID_HOME"

# Track any temporary env vars we set so we can scrub them in finally
$origEnv = @{
    CHAMVIEC_KEYSTORE_PATH     = $env:CHAMVIEC_KEYSTORE_PATH
    CHAMVIEC_KEYSTORE_PASSWORD = $env:CHAMVIEC_KEYSTORE_PASSWORD
    CHAMVIEC_KEY_ALIAS         = $env:CHAMVIEC_KEY_ALIAS
    CHAMVIEC_KEY_PASSWORD      = $env:CHAMVIEC_KEY_PASSWORD
}

$signedRelease = $false
$effectiveKeystorePath = $KeystorePath
$effectiveKeyAlias = $KeyAlias
$effectiveStorePass = $env:CHAMVIEC_KEYSTORE_PASSWORD

try {
    # 3. Build web bundle for Capacitor & sync native Android project
    if (-not $SkipWebBuild) {
        Push-Location $repoRoot
        try {
            Write-Host ''
            Write-Host 'Running: npm run build:capacitor' -ForegroundColor Cyan
            & npm.cmd run build:capacitor
            if ($LASTEXITCODE -ne 0) {
                throw "Web build (npm run build:capacitor) failed with exit code $LASTEXITCODE."
            }

            Write-Host ''
            Write-Host 'Running: npx cap sync android' -ForegroundColor Cyan
            & npx.cmd cap sync android
            if ($LASTEXITCODE -ne 0) {
                throw "Capacitor sync (npx cap sync android) failed with exit code $LASTEXITCODE."
            }
        } finally {
            Pop-Location
        }
    } else {
        Write-Host 'Web build    : SKIPPED (-SkipWebBuild specified)' -ForegroundColor Yellow
    }

    # 4. Resolve signing credentials for release builds
    $gradleArgs = @('--no-daemon')
    if ($Mode -eq 'release') {
        $fileProps = Read-KeystoreProperties -Path $keystorePropsPath
        $hasFileSigning = ($fileProps['storeFile'] -and $fileProps['storePassword'] -and $fileProps['keyAlias'] -and $fileProps['keyPassword'])

        if ($Unsigned) {
            Write-Host 'Release mode : UNSIGNED (-Unsigned specified)' -ForegroundColor Yellow
            $env:CHAMVIEC_KEYSTORE_PATH = ''
            $env:CHAMVIEC_KEYSTORE_PASSWORD = ''
            $env:CHAMVIEC_KEY_ALIAS = ''
            $env:CHAMVIEC_KEY_PASSWORD = ''
            $gradleArgs += '-PunsignedBuild=true'
        } elseif ($hasFileSigning -and -not $env:CHAMVIEC_KEYSTORE_PASSWORD) {
            $effectiveKeystorePath = $fileProps['storeFile'] -replace '\\\\', '\'
            $effectiveKeyAlias = $fileProps['keyAlias']
            $effectiveStorePass = $fileProps['storePassword']
            if (-not (Test-Path -LiteralPath $effectiveKeystorePath)) {
                throw "Keystore configured in android\keystore.properties not found at: $effectiveKeystorePath"
            }
            Write-Host 'Release mode : SIGNED (using android\keystore.properties)' -ForegroundColor Green
            $signedRelease = $true
        } else {
            if (-not (Test-Path -LiteralPath $effectiveKeystorePath)) {
                throw "Upload keystore not found at '$effectiveKeystorePath'. Pass -KeystorePath <path> or use -Unsigned for a dry-run build."
            }
            Write-Host "Keystore     : $effectiveKeystorePath (found)" -ForegroundColor Green

            $storePass = $env:CHAMVIEC_KEYSTORE_PASSWORD
            $keyPass = $env:CHAMVIEC_KEY_PASSWORD

            if (-not $effectiveKeyAlias) {
                $effectiveKeyAlias = (Read-Host 'Enter keystore key alias (e.g. upload)').Trim()
                if (-not $effectiveKeyAlias) {
                    throw 'Key alias cannot be empty for a signed release build.'
                }
            }
            if (-not $storePass) {
                $secureStorePass = Read-Host -AsSecureString 'Enter keystore password'
                $storePass = ConvertFrom-SecureStringPlain -SecureValue $secureStorePass
                if (-not $storePass) {
                    throw 'Keystore password cannot be empty for a signed release build.'
                }
            }
            if (-not $keyPass) {
                $secureKeyPass = Read-Host -AsSecureString 'Enter key password (press Enter if same as keystore password)'
                $keyPass = ConvertFrom-SecureStringPlain -SecureValue $secureKeyPass
                if (-not $keyPass) {
                    $keyPass = $storePass
                }
            }

            $env:CHAMVIEC_KEYSTORE_PATH = $effectiveKeystorePath
            $env:CHAMVIEC_KEYSTORE_PASSWORD = $storePass
            $env:CHAMVIEC_KEY_ALIAS = $effectiveKeyAlias
            $env:CHAMVIEC_KEY_PASSWORD = $keyPass
            $effectiveStorePass = $storePass
            $signedRelease = $true
            Write-Host "Release mode : SIGNED (alias: $effectiveKeyAlias)" -ForegroundColor Green
        }
    }

    # 5. Invoke Gradle build
    $gradleTasks = @()
    if ($Mode -eq 'debug') {
        $gradleTasks += 'assembleDebug'
    } else {
        $gradleTasks += 'bundleRelease'
        if ($AlsoApk) {
            $gradleTasks += 'assembleRelease'
        }
    }

    $allGradleArgs = $gradleTasks + $gradleArgs
    Write-Host ''
    Write-Host "Running: .\gradlew.bat $($allGradleArgs -join ' ')" -ForegroundColor Cyan

    Push-Location $androidDir
    try {
        & $gradlew @allGradleArgs
        if ($LASTEXITCODE -ne 0) {
            throw "Gradle build failed with exit code $LASTEXITCODE."
        }
    } finally {
        Pop-Location
    }

    # 6. Report build outputs
    Write-Host ''
    Write-Host '=== Build Outputs ===' -ForegroundColor Green
    $expectedArtifacts = @()
    if ($Mode -eq 'debug') {
        $expectedArtifacts += Join-Path $androidDir 'app\build\outputs\apk\debug\app-debug.apk'
    } else {
        $expectedArtifacts += Join-Path $androidDir 'app\build\outputs\bundle\release\app-release.aab'
        if ($AlsoApk) {
            $signedApk = Join-Path $androidDir 'app\build\outputs\apk\release\app-release.apk'
            $unsignedApk = Join-Path $androidDir 'app\build\outputs\apk\release\app-release-unsigned.apk'
            if (Test-Path -LiteralPath $signedApk) {
                $expectedArtifacts += $signedApk
            } elseif (Test-Path -LiteralPath $unsignedApk) {
                $expectedArtifacts += $unsignedApk
            }
        }
    }

    foreach ($artifact in $expectedArtifacts) {
        if (Test-Path -LiteralPath $artifact) {
            $item = Get-Item -LiteralPath $artifact
            $status = if ($Mode -eq 'debug') { 'debug-signed' } elseif ($signedRelease) { 'release-signed' } else { 'UNSIGNED' }
            Write-Host "  [$status] $($item.FullName)" -ForegroundColor White
            Write-Host "             Size: $(Format-FileSize -Bytes $item.Length)" -ForegroundColor Gray
        } else {
            Write-Warning "Expected output artifact not found: $artifact"
        }
    }

    if ($PrintSha256) {
        Write-Host ''
        Write-Host '=== Keystore SHA-256 Fingerprint ===' -ForegroundColor Cyan
        $keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe'
        if (-not (Test-Path -LiteralPath $effectiveKeystorePath)) {
            Write-Warning "Cannot inspect SHA-256: keystore not found at $effectiveKeystorePath"
        } else {
            $ktArgs = @('-list', '-v', '-keystore', $effectiveKeystorePath)
            if ($effectiveKeyAlias) {
                $ktArgs += @('-alias', $effectiveKeyAlias)
            }
            if ($effectiveStorePass) {
                $ktArgs += @('-storepass', $effectiveStorePass)
            }
            $ktOutput = & $keytool @ktArgs 2>&1
            $shaLines = $ktOutput | Where-Object { $_ -match 'SHA256:' -or $_ -match 'Alias name:' }
            if ($shaLines) {
                $shaLines | ForEach-Object { Write-Host "  $($_)" -ForegroundColor White }
            } else {
                $ktOutput | ForEach-Object { Write-Host "  $_" }
            }
        }
    }
} finally {
    # Scrub temporary signing credentials from current process environment
    foreach ($kv in $origEnv.GetEnumerator()) {
        if ($null -eq $kv.Value) {
            Remove-Item -Path ("Env:" + $kv.Key) -ErrorAction SilentlyContinue
        } else {
            Set-Item -Path ("Env:" + $kv.Key) -Value $kv.Value
        }
    }
}
