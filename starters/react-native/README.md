# Template Repo Mobile React Native

Plain React Native + TypeScript template aligned with ImplementSprint mobile repository conventions.

## Stack

- React Native CLI (bare workflow)
- TypeScript strict mode
- React Navigation (native stack)
- Jest unit tests
- Maestro E2E scaffolding (Android + iOS)
- GitHub Actions caller for central mobile pipeline

## Windows + Android local prerequisites

For local Android builds and Maestro runs on Windows, install and configure:

- Android Studio + Android SDK + Platform-tools
- Java 17 (Temurin/OpenJDK)
- Node.js 18+

Set environment variables (User scope recommended):

- ANDROID_HOME=C:\Users\<you>\AppData\Local\Android\Sdk
- JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.x.x
- Path includes %ANDROID_HOME%\platform-tools and Java bin

Then verify:

```powershell
adb version
java -version
npm --version
```

## E2E test commands

Primary path (recommended):

```bash
npm run maestro:validate
npm run maestro:test
```

Platform-specific:

```bash
npm run maestro:test:android
npm run maestro:test:ios
```

## Runtime config

Set these as environment variables before you build. `.env.example` lists example values:

- `RN_PUBLIC_APP_NAME`
- `RN_PUBLIC_APP_ENV`
- `RN_PUBLIC_API_BASE_URL`

Babel writes these values into the app when it is built, so changing one needs a new build. Anyone can read them in the finished app, so never put a secret in them. `.env` files are not loaded automatically. The AlphaCI release sets `RN_PUBLIC_API_BASE_URL` and `RN_PUBLIC_APP_ENV` for each branch.

## Central pipeline caller

This repo includes `.github/workflows/mobile-pipeline-caller.yml`, which forwards to the central reusable workflow with:

- `mobile_stack=react-native`
- default branches `test`,`uat`,`main` for push and pull_request
- Maestro enabled by default
- K6 disabled by default

Set repository variable `MOBILE_SINGLE_SYSTEMS_JSON` with:

```json
{ "name": "MyApp-Mobile", "dir": ".", "mobile_stack": "react-native" }
```

Manual dispatch supports optional JSON overrides via `systems_json_override`.

Example override for a second React Native app in the same repo:

```json
[{"name":"mobile-rn-alt","path":"apps/mobile-rn-alt","branch":"main","platform":"mobile","stack":"react-native"}]
```

Optional per-system flags can also be included when needed:

```json
{
  "name": "MyApp-Mobile",
  "dir": ".",
  "mobile_stack": "react-native",
  "enable_android_build": true,
  "enable_ios_build": true
}
```
