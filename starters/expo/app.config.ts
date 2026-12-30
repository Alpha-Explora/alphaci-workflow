import type { ExpoConfig } from 'expo/config';

type RuntimeEnvironment = 'development' | 'staging' | 'production';

const defaultAppName = 'Template Repo Mobile Single';
const defaultApplicationId = 'com.anonymous.templaterepombsingle';
const defaultEnvironment: RuntimeEnvironment = 'development';
const defaultApiBaseUrl = 'https://api.example.com';
const allowedEnvironments = new Set<RuntimeEnvironment>(['development', 'staging', 'production']);

function resolveEnvironment(value: string | undefined): RuntimeEnvironment {
  if (value && allowedEnvironments.has(value as RuntimeEnvironment)) {
    return value as RuntimeEnvironment;
  }

  return defaultEnvironment;
}

export default function getExpoConfig(): ExpoConfig {
  const appName = process.env.EXPO_PUBLIC_APP_NAME ?? defaultAppName;
  const environment = resolveEnvironment(process.env.EXPO_PUBLIC_APP_ENV);
  const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? defaultApiBaseUrl;

  return {
    name: appName,
    slug: 'template-repo-mobile-single',
    // The AlphaCI release sets the ALPHACI_ values. Local builds use the defaults.
    version: process.env.ALPHACI_VERSION_NAME ?? '1.0.0',
    orientation: 'portrait',
    scheme: 'templatemobilesingle',
    userInterfaceStyle: 'automatic',
    experiments: {
      tsconfigPaths: true,
    },
    android: {
      package: process.env.ALPHACI_APPLICATION_ID ?? defaultApplicationId,
      versionCode: Number(process.env.ALPHACI_VERSION_CODE ?? '1'),
    },
    ios: {
      bundleIdentifier: defaultApplicationId,
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    extra: {
      appName,
      environment,
      apiBaseUrl,
    },
  };
}
