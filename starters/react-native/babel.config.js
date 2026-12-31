module.exports = api => {
  const plugins = [
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@app': './src/app',
          '@config': './src/config',
          '@features': './src/features',
          '@navigation': './src/navigation',
          '@theme': './src/theme',
          '@utils': './src/utils',
        },
      },
    ],
  ];

  // Writes these values into the app when it is built. They are readable in the
  // finished app, so never add a secret. Tests read process.env directly.
  if (!api.env('test')) {
    plugins.push([
      'transform-inline-environment-variables',
      {include: Object.keys(process.env).filter(name => name.startsWith('RN_PUBLIC_'))},
    ]);
  }

  return {presets: ['module:@react-native/babel-preset'], plugins};
};
