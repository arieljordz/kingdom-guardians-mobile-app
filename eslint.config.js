const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

const RUNTIME_PACKAGES = [
  'react',
  'react/*',
  'react-native',
  'react-native/*',
  'react-native-*',
  '@shopify/*',
  'expo',
  'expo/*',
  'expo-*',
  'zustand',
  'zustand/*',
];

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  { ignores: ['android/*', 'ios/*', 'dist/*', '.expo/*'] },
  {
    files: ['scripts/**/*.js', 'plugins/**/*.js'],
    languageOptions: { globals: { __dirname: 'readonly', Buffer: 'readonly' } },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  {
    // Domain and engine must stay pure TypeScript (see CLAUDE.md).
    files: ['src/domain/**/*.ts', 'src/engine/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                ...RUNTIME_PACKAGES,
                '@/presentation/*',
                '@/infrastructure/*',
                '@/store/*',
                '@/application/*',
              ],
              message: 'Domain and engine code must not depend on UI, platform or storage.',
            },
          ],
        },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Date', property: 'now', message: 'Use simulation time.' },
        { object: 'Math', property: 'random', message: 'Inject a random source.' },
      ],
    },
  },
]);
