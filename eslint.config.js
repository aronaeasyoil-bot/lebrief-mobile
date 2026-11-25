// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*'],
  },
  {
    // French copy uses apostrophes everywhere; escaping them in JSX hurts readability.
    rules: { 'react/no-unescaped-entities': 'off' },
  },
]);
