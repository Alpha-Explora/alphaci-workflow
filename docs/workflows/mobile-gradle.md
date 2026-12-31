# mobile-gradle.yml

Builds an Android app with Gradle, for a React Native or a native Kotlin
project, and uploads the APK and AAB.

- Source: `.github/workflows/mobile-gradle.yml`
- Trigger: `workflow_call`
- Used by: [mobile-react-native.yml](mobile-react-native.md). Not called by the staged generator.

## Inputs

| Input | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `working-directory` | string | no | `.` | Directory that holds the project. |
| `system-name` | string | yes | | Display name, used in artifact names. |
| `node-version` | number | no | `24` | Node.js version (React Native only). |
| `java-version` | string | no | `17` | Temurin JDK version. |
| `project-type` | string | no | `auto` | `auto`, `react-native` or `kotlin`. `auto` picks `react-native` when `package.json` exists. |
| `gradle-task` | string | no | `assembleDebug` | Gradle task, run as `./gradlew <task> --no-daemon --stacktrace --warning-mode all`. |
| `android-build-command` | string | no | `""` | Full build command override, run from the Gradle wrapper directory. |
| `app-settings` | string | no | `""` | Public settings built into the app. One `EXPO_PUBLIC_NAME=value` or `RN_PUBLIC_NAME=value` a line. See [App settings](mobile-android-release.md#app-settings). |
| `enable-docker-build` | boolean | no | `false` | Not used. |
| `docker-image-name` | string | no | `""` | Not used. |
| `dockerfile-path` | string | no | `Dockerfile` | Not used. |
| `upload-artifact` | boolean | no | `true` | Upload the APK and AAB as `<system-name>-android-build`. |
| `android-runner` | string | no | `ubuntu-latest` | Runner label for the Android builds. Ignored in public repositories. See [Android build machine](../android-build-machine.md). |

## Secrets

None.

## Outputs

None.

## Permissions

Workflow: `contents: read`.

## Jobs

| Job | Runs when | What it does |
| --- | --- | --- |
| `gradle-build` | always | For React Native: installs dependencies, adds missing `@react-native-community/cli*` packages, runs `expo prebuild` when `android/` is missing, patches `MainApplication.java` and debug JS bundling for CI. Then finds `gradlew` (root, `android/`, or up to four levels deep), adds `kotlinVersion=2.0.21` when unset, sets up the JDK and Gradle cache, builds, and stages the largest APK and AAB as `<system-name>-android.apk/.aab`. |

## Example

```yaml
jobs:
  android:
    uses: Alpha-Explora/alphaci-workflow/.github/workflows/mobile-gradle.yml@v1
    with:
      system-name: mobile
      project-type: react-native
      gradle-task: assembleDebug
```

## Notes

- The artifact is kept for one day. Rerun the whole pipeline, not only Maestro,
  after that.
- A run that produces neither an APK nor an AAB fails when `upload-artifact` is
  true.
