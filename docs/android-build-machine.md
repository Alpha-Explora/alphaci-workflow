# Android build machine

Runs the two Android builds of the mobile pipelines on your own computer, so they
do not use GitHub minutes. Checks, emulator tests and signing stay on GitHub. The
signing key never reaches the machine.

Use it for private repositories only. The workflows ignore the setting in a public
repository, because anyone could open a pull request whose code runs on the machine.

## Requirements

- Linux on x64 with at least 16 GB of memory. macOS should work and is not tested.
- `git`, `curl`, `unzip`, `jq`, `python3` and `perl`.
- An Android SDK with its licenses accepted, and `ANDROID_HOME` set for the runner
  service. Gradle downloads the SDK and NDK versions an app asks for.
- Nothing on it that app code must not reach. A build can read what the runner user
  can read. Use a dedicated user, and do not use a production server.

## Setup

1. In the app repository, open **Settings → Actions → Runners → New self-hosted
   runner** and follow the Linux steps. Add the label `alphaci-android`.
2. Put `ANDROID_HOME=/path/to/sdk` in the `.env` file of the runner directory.
3. Install it as a service with `sudo ./svc.sh install` and `sudo ./svc.sh start`.
4. Set the repository variable `ANDROID_RUNNER` to `alphaci-android`.

To go back to GitHub, delete `ANDROID_RUNNER`. Do this when the machine is off,
because a job waits for it instead of moving to GitHub.

One runner builds one app at a time.
