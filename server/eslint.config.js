module.exports = [
  { languageOptions: { globals: { ...require('globals').node } } },
  { rules: { 'no-unused-vars': 'warn', 'semi': ['error', 'always'], 'quotes': ['warn', 'single'] } }
];
