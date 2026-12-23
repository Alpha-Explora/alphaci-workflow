# mobile-android-release.yml

Builds a React Native app in release mode and signs it as an installable APK.
The build job runs the app's code without any signing secret. A second job
signs the result with Android SDK tools only.

- Source: `.github/workflows/mobile-android-release.yml`
- Trigger: `workflow_call`
- Used by: [service-react-native.yml](service-react-native.md). Not called by the staged generator.

## Inputs

| Input | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `system-dir` | string | no | `.` | Directory that holds the app. |
| `system-name` | string | yes | | Display name, used in artifact and file names. |
| `application-id` | string | yes | | Production application ID, such as `com.company.app`. |
| `release-format` | string | no | `apk` | Only `apk` is supported. |
| `version-name` | string | no | `""` | Version shown to users. Empty uses `version` in `package.json`. |
| `node-version` | number | no | `24` | Node.js version. |
| `java-version` | string | no | `17` | Temurin JDK version. |

## Secrets

| Secret | Required | Description |
| --- | --- | --- |
| `ANDROID_KEYSTORE_BASE64` | to sign | Base64 of the signing keystore. |
| `ANDROID_KEYSTORE_PASSWORD` | to sign | Keystore password. |
| `ANDROID_KEY_ALIAS` | to sign | Key alias in the keystore. |
| `ANDROID_KEY_PASSWORD` | no | Key password. Defaults to the keystore password. |

## Outputs

| Output | Description |
| --- | --- |
| `application-id` | Application ID that was built, with the branch suffix. |
| `version-code` | Android version code. |
| `version-name` | Android version name. |
| `artifact-name` | Artifact that holds the signed APK, `<system-name>-android-apk`. |

## Permissions

Workflow: `contents: read`.

## Jobs

| Job | Runs when | What it does |
| --- | --- | --- |
| `build` | always | Resolves the application ID and version, installs dependencies, runs `:app:assembleRelease` and uploads the unsigned APK for one day. |
| `sign` | `build` succeeded | Checks the APK has the requested ID and version and is not debuggable, aligns it for 16 KB pages, signs it, verifies the signature and uploads it with a SHA-256 file for 30 days. |

## Branches

| Branch | Application ID |
| --- | --- |
| `dev`, `test` | `<application-id>.dev` |
| `uat` | `<application-id>.uat` |
| `main` | `<application-id>` |

Any other branch fails. The separate IDs let one phone hold all three builds.

## App requirements

`android/app/build.gradle` must read these Gradle properties. The React Native
starter already does.

| Property | Sets |
| --- | --- |
| `alphaciApplicationId` | `applicationId` |
| `alphaciVersionCode` | `versionCode` |
| `alphaciVersionName` | `versionName` |
| `alphaciUnsigned` | No `signingConfig` for the release build when `true` |

## Example

```yaml
jobs:
  android-release:
    uses: Alpha-Explora/alphaci-workflow/.github/workflows/mobile-android-release.yml@internal-v1
    with:
      system-name: mobile
      application-id: com.company.app
    secrets: inherit
```

## Notes

- The version code is the run number times 100 plus the run attempt. It restarts
  if the calling workflow file is renamed, and Android then refuses the update.
- Keep a backup of the keystore. Without it, a new APK cannot update an
  installed one.
- `secrets: inherit` works only when the calling repository belongs to the same
  organization or enterprise. Pass the secrets by name otherwise.
- Google Play upload is not part of this workflow.
