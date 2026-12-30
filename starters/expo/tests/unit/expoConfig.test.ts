import getExpoConfig from '../../app.config';

describe('getExpoConfig', () => {
  afterEach(() => {
    for (const name of Object.keys(process.env)) {
      if (name.startsWith('EXPO_PUBLIC_APP_') || name.startsWith('EXPO_PUBLIC_API_') || name.startsWith('ALPHACI_')) {
        delete process.env[name];
      }
    }
  });

  it('uses the defaults for a local build', () => {
    const config = getExpoConfig();

    expect(config.name).toBe('Template Repo Mobile Single');
    expect(config.version).toBe('1.0.0');
    expect(config.android).toEqual({ package: 'com.anonymous.templaterepombsingle', versionCode: 1 });
    expect(config.extra).toEqual({
      appName: 'Template Repo Mobile Single',
      environment: 'development',
      apiBaseUrl: 'https://api.example.com',
    });
  });

  it('takes the app ID and version from the release', () => {
    process.env.ALPHACI_APPLICATION_ID = 'com.company.app.uat';
    process.env.ALPHACI_VERSION_CODE = '4201';
    process.env.ALPHACI_VERSION_NAME = '1.4.0';

    const config = getExpoConfig();

    expect(config.version).toBe('1.4.0');
    expect(config.android).toEqual({ package: 'com.company.app.uat', versionCode: 4201 });
  });

  it('embeds environment overrides into Expo extra', () => {
    process.env.EXPO_PUBLIC_APP_NAME = 'Template Staging';
    process.env.EXPO_PUBLIC_APP_ENV = 'staging';
    process.env.EXPO_PUBLIC_API_BASE_URL = 'https://staging.api.example.com';

    const config = getExpoConfig();

    expect(config.name).toBe('Template Staging');
    expect(config.extra).toEqual({
      appName: 'Template Staging',
      environment: 'staging',
      apiBaseUrl: 'https://staging.api.example.com',
    });
  });
});
