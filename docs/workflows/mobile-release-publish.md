# mobile-release-publish.yml

Saves a signed APK in GitHub Releases. Release files do not expire and do not
count towards the Actions storage limit.

- Source: `.github/workflows/mobile-release-publish.yml`
- Trigger: `workflow_call`
- Used by: the customer templates `react-native-service-pipeline.yml` and `expo-service-pipeline.yml`. Not called by the staged generator.

## Inputs

| Input | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `system-name` | string | yes | | Used in the release title and tag. |
| `artifact-name` | string | yes | | Artifact that holds the signed APK and its SHA-256 file. |
| `application-id` | string | yes | | Application ID of the APK. |
| `version-name` | string | yes | | Version shown to users. |
| `version-code` | string | yes | | Android version code. |
| `api-url` | string | no | `""` | API address, shown in the release notes. |

## Secrets

None. It uses `GITHUB_TOKEN`.

## Outputs

| Output | Description |
| --- | --- |
| `release-url` | GitHub Release page. |

## Permissions

Workflow: `contents: read`. The `publish` job asks for `contents: write`, so the calling
job must grant it or GitHub rejects the run at startup.

## Jobs

| Job | Runs when | What it does |
| --- | --- | --- |
| `publish` | always | Checks the SHA-256 file and creates the release `<system-name>-<branch>-v<version>-<version code>`. `dev` and `uat` are pre-releases. `main` is marked latest. |

## Example

```yaml
jobs:
  save-apk:
    needs: [pipeline]
    if: ${{ needs.pipeline.outputs.android-artifact-name != '' }}
    permissions:
      contents: write
    uses: Alpha-Explora/alphaci-workflow/.github/workflows/mobile-release-publish.yml@internal-v1
    with:
      system-name: mobile
      artifact-name: ${{ needs.pipeline.outputs.android-artifact-name }}
      application-id: ${{ needs.pipeline.outputs.android-application-id }}
      version-name: ${{ needs.pipeline.outputs.android-version-name }}
      version-code: ${{ needs.pipeline.outputs.android-version-code }}
```

## Notes

- Anyone who can read the repository can download the APK. In a public
  repository that is everyone.
- It is a separate job so that no job running app code can write to the
  repository.
