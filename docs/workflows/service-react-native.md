# service-react-native.yml

Runs the CI pipeline for one React Native app. It runs the React Native mobile
pipeline (standard check, unit tests, lint, security scan, Android and iOS
simulator builds, Maestro E2E), then an optional signed Android release and an
optional production approval gate.

- Source: `.github/workflows/service-react-native.yml`
- Trigger: `workflow_call`
- Used by: the customer template `workflow-templates/customer/react-native-service-pipeline.yml`. AlphaCI renders that template for the existing-repository setup pull request and for the catalog generate API. New projects use the staged generator, which does not call this workflow.
- Calls: [mobile-react-native.yml](mobile-react-native.md), [mobile-android-release.yml](mobile-android-release.md), [production-gate.yml](production-gate.md)

## Inputs

| Input | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `service-name` | string | yes | | Display name, also used in artifact names. |
| `service-path` | string | no | `.` | Directory that holds the app. |
| `node-version` | number | no | `24` | Node.js version. |
| `java-version` | string | no | `17` | JDK version for Android builds. |
| `coverage-threshold` | number | no | `80` | Minimum line coverage. |
| `enable-lint` | boolean | no | `true` | Run lint. |
| `enable-security-scan` | boolean | no | `true` | Run the security scan. |
| `enable-android-build` | boolean | no | `true` | Build the Android debug APK. |
| `enable-ios-build` | boolean | no | `true` | Build the iOS simulator app. |
| `enable-maestro` | boolean | no | `true` | Run Maestro on an Android emulator. |
| `enable-maestro-ios` | boolean | no | `true` | Run Maestro on an iOS simulator. |
| `android-build-command` | string | no | `./gradlew assembleDebug -PbundleInDebug=true --no-daemon --stacktrace --warning-mode all` | Android build command, run from the Gradle wrapper directory. |
| `maestro-test-command` | string | no | `maestro test .maestro` | Maestro Android command. |
| `maestro-ios-test-command` | string | no | `maestro test .maestro` | Maestro iOS command. |
| `ios-runner` | string | no | `macos-15` | Passed to `mobile-react-native.yml`, which does not use it. |
| `ios-xcode-version` | string | no | `16.4` | Passed to `mobile-react-native.yml`, which does not use it. |
| `ios-xcode-fallbacks` | string | no | `16.3,16.2,26.2` | Passed to `mobile-react-native.yml`, which does not use it. |
| `require-production-approval` | boolean | no | `false` | Run the production gate. |
| `production-staging-url` | string | no | `""` | URL shown by the production gate. |
| `enable-android-release` | boolean | no | `false` | Build a signed Android release after the checks pass. |
| `android-application-id` | string | no | `""` | Production application ID. Required for a release. |
| `mobile-api-url-dev` | string | no | `""` | API address for `dev` releases. |
| `mobile-api-url-uat` | string | no | `""` | API address for `uat` releases. |
| `mobile-api-url-main` | string | no | `""` | API address for `main` releases. |
| `app-settings` | string | no | `""` | Public settings built into the app. One `EXPO_PUBLIC_NAME=value` or `RN_PUBLIC_NAME=value` a line. See [App settings](mobile-android-release.md#app-settings). |
| `android-release-format` | string | no | `apk` | Only `apk` is supported. |
| `enable-secret-scan` | boolean | no | `true` | Run `gitleaks-scan.yml`. |
| `android-runner` | string | no | `ubuntu-latest` | Runner label for the Android builds. Ignored in public repositories. See [Android build machine](../android-build-machine.md). |
| `android-artifact-retention-days` | number | no | `30` | Days GitHub keeps the signed APK artifact. |

## Secrets

None declared. The `mobile` and `android-release` jobs use `secrets: inherit`. A
release needs the `ANDROID_*` secrets in
[mobile-android-release.yml](mobile-android-release.md).

## Outputs

Empty when no release was built.

| Output | Description |
| --- | --- |
| `android-artifact-name` | Artifact that holds the signed APK. |
| `android-application-id` | Application ID that was built. |
| `android-version-code` | Android version code. |
| `android-version-name` | Android version name. |
| `android-api-url` | API address built into the app. |

## Permissions

Workflow: `contents: read`.

## Jobs

| Job | Runs when | What it does |
| --- | --- | --- |
| `mobile` | always | Calls `mobile-react-native.yml`. |
| `android-release` | `enable-android-release` is true, `mobile` succeeded, and the run is a push or manual run on `dev`, `uat` or `main` | Calls `mobile-android-release.yml`. |
| `production-gate` | `require-production-approval` is true and `mobile` succeeded | Calls `production-gate.yml` with `app-type: mobile`. |

## Example

```yaml
jobs:
  pipeline:
    uses: Alpha-Explora/alphaci-workflow/.github/workflows/service-react-native.yml@v1
    with:
      service-name: mobile
      enable-maestro-ios: false
    secrets: inherit
```

## Notes

- The customer template reads `REQUIRE_PRODUCTION_APPROVAL` and
  `PRODUCTION_STAGING_URL` from repository variables. It turns the Android
  release on when `ANDROID_RELEASE_ENABLED` is `true` and passes
  `ANDROID_APPLICATION_ID` and the `MOBILE_API_URL_*` variables.
- The debug build that Maestro tests uses the app's default API address. Only the
  release build gets the branch address.
- On this branch the customer template pins internal-v1, except the access check,
  which stays on 1. On main everything pins 1.
- The iOS jobs run on `macos-15` with Xcode 26.2 regardless of the `ios-*`
  inputs.
