# mobile-android-release.yml

Builds a React Native or Expo app in release mode and signs it as an installable APK.
The build job runs the app's code without any signing secret. A second job
signs the result with Android SDK tools only.

- Source: `.github/workflows/mobile-android-release.yml`
- Trigger: `workflow_call`
- Used by: [service-react-native.yml](service-react-native.md), [service-expo.yml](service-expo.md). Not called by the staged generator.

## Inputs

| Input | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `system-dir` | string | no | `.` | Directory that holds the app. |
| `system-name` | string | yes | | Display name, used in artifact and file names. |
| `application-id` | string | yes | | Production application ID, such as `com.company.app`. |
| `api-url-dev` | string | no | `""` | API address for `dev` releases. |
| `api-url-uat` | string | no | `""` | API address for `uat` releases. |
| `api-url-main` | string | no | `""` | API address for `main` releases. |
| `app-settings` | string | no | `""` | Public settings built into the app. One `EXPO_PUBLIC_NAME=value` or `RN_PUBLIC_NAME=value` a line. See [App settings](#app-settings). |
| `release-format` | string | no | `apk` | Only `apk` is supported. |
| `version-name` | string | no | `""` | Version shown to users. Empty uses `version` in `package.json`. |
| `node-version` | number | no | `24` | Node.js version. |
| `java-version` | string | no | `17` | Temurin JDK version. |
| `android-runner` | string | no | `ubuntu-latest` | Runner label for the Android builds. Ignored in public repositories. See [Android build machine](../android-build-machine.md). |
| `artifact-retention-days` | number | no | `30` | Days GitHub keeps the signed APK artifact. |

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
| `api-url` | API address built into the app. |
| `artifact-name` | Artifact that holds the signed APK, `<system-name>-android-apk`. |

## Permissions

Workflow: `contents: read`.

## Jobs

| Job | Runs when | What it does |
| --- | --- | --- |
| `build` | always | Resolves the application ID and version, installs dependencies, runs `expo prebuild` when `android/` is missing, runs `:app:assembleRelease` and uploads the unsigned APK for one day. |
| `sign` | `build` succeeded | Warns about libraries without 16 KB page support, checks the APK has the requested ID, version and API address and is not debuggable, aligns it for 16 KB pages, signs it, verifies the signature and uploads it with a SHA-256 file. |

## Branches

| Branch | Application ID | API address | `*_PUBLIC_APP_ENV` |
| --- | --- | --- | --- |
| `dev` | `<application-id>.dev` | `api-url-dev` | `development` |
| `uat` | `<application-id>.uat` | `api-url-uat` | `staging` |
| `main` | `<application-id>` | `api-url-main` | `production` |

Any other branch fails. The separate IDs let one phone hold all three builds.

The release fails when the address for its branch is empty, is not `https`, has a
login or query, or is an `example.com` address.

## App settings

An app that needs more than the API address, such as a Supabase address or a map key,
takes it from `app-settings`. The Expo and React Native templates fill it from one
repository variable for each branch:

| Branch | Variable |
| --- | --- |
| `dev` | `MOBILE_ENV_DEV` |
| `uat` | `MOBILE_ENV_UAT` |
| `main` | `MOBILE_ENV_MAIN` |

```text
# One setting a line
EXPO_PUBLIC_SUPABASE_URL=https://project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=the-anon-key
```

A pull request uses the variable of its target branch. The test build for the emulator
gets the same settings. A branch without its variable gets none, and never those of
another branch.

Anyone can read these values in the app, so the build stops on a name without the
`EXPO_PUBLIC_` or `RN_PUBLIC_` prefix and on a Supabase secret or service role key.
It also stops on `API_BASE_URL` and `APP_ENV`, which AlphaCI sets. A React Native app
must list the names in `babel.config.js`. The starter includes every `RN_PUBLIC_` name.

## App requirements

### React Native

`android/app/build.gradle` must read these Gradle properties. The React Native
starter already does.

| Property | Sets |
| --- | --- |
| `alphaciApplicationId` | `applicationId` |
| `alphaciVersionCode` | `versionCode` |
| `alphaciVersionName` | `versionName` |
| `alphaciUnsigned` | No `signingConfig` for the release build when `true` |

The JavaScript must also take `RN_PUBLIC_API_BASE_URL` and `RN_PUBLIC_APP_ENV` from
the build environment. The starter does this in `babel.config.js` with
`babel-plugin-transform-inline-environment-variables`. The `sign` job fails when the
address is not in the APK.

### Expo

No Expo account is needed. `app.config` must read these environment variables. The Expo
starter already does.

| Variable | Sets |
| --- | --- |
| `ALPHACI_APPLICATION_ID` | `android.package` |
| `ALPHACI_VERSION_CODE` | `android.versionCode` |
| `ALPHACI_VERSION_NAME` | `version` |
| `EXPO_PUBLIC_API_BASE_URL`, `EXPO_PUBLIC_APP_ENV` | Read by the app code. Expo writes them in at build time. |

An app that commits its `android/` directory follows the React Native rules for the ID
and version. Expo signs its build with the debug key, which the `sign` job replaces.

## Example

```yaml
jobs:
  android-release:
    uses: Alpha-Explora/alphaci-workflow/.github/workflows/mobile-android-release.yml@internal-v1
    with:
      system-name: mobile
      application-id: com.company.app
      api-url-dev: https://dev-api.company.com
      api-url-uat: https://uat-api.company.com
      api-url-main: https://api.company.com
    secrets: inherit
```

## Notes

- The version code is the run number times 100 plus the run attempt. It restarts
  if the calling workflow file is renamed, and Android then refuses the update.
- The API address can be read from the APK. Do not put a key or password in it.
- A warning about 16 KB memory pages names the 64-bit libraries that need an
  update. The APK is still released, but it does not work on phones with 16 KB
  pages, and Google Play refuses it. Update the package that ships the library.
- Changing an address needs a new release. Installed apps keep the old one.
- Keep a backup of the keystore. Without it, a new APK cannot update an
  installed one.
- `secrets: inherit` works only when the calling repository belongs to the same
  organization or enterprise. Pass the secrets by name otherwise.
- [mobile-release-publish.yml](mobile-release-publish.md) saves the APK for good.
- Google Play upload is not part of this workflow.
