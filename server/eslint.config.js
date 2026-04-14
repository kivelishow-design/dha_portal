module.exports = [
  { languageOptions: { globals: { ...require('globals').node } } },
  { rules: { 
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    'semi': ['error', 'always'],
    'quotes': ['warn', 'single'],
    'no-console': 'off'
  }}
];
