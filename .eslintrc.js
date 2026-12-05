// Architecture boundaries (see ARCHITECTURE.md):  app -> features -> shared
//
//   error:  shared importing a feature
//   error:  a feature importing another feature's internals (use '@/features/<name>' only)
//   error:  shared / features importing '@/app/*' (store is reached via @/shared/store/root)
const fs = require('fs');
const path = require('path');

const FEATURES_DIR = path.join(__dirname, 'src/features');
const features = fs.existsSync(FEATURES_DIR)
  ? fs.readdirSync(FEATURES_DIR, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
  : [];

const noAppImports = {
  group: ['@/app', '@/app/**'],
  message: "shared/ and features/ must not depend on app/. Use @/shared/store/root and @/shared/navigation instead.",
};

module.exports = {
  root: true,
  extends: '@react-native',
  settings: {
    'import/resolver': {
      typescript: {
        project: './tsconfig.json',
      },
    },
  },
  rules: {
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'react-hooks/exhaustive-deps': 'warn',
  },
  overrides: [
    {
      files: ['src/shared/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@/features', '@/features/**'],
                message: 'shared/ must not import from features/. Move the code to shared/ or pass it in as a prop.',
              },
              noAppImports,
            ],
          },
        ],
      },
    },
    {
      files: ['src/shared/ui/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            paths: [
              { name: 'axios', message: 'UI primitives must not call APIs. Use shared/api from a feature hook.' },
            ],
            patterns: [
              {
                group: ['@/features', '@/features/**'],
                message: 'shared/ must not import from features/.',
              },
              noAppImports,
              {
                group: ['@/shared/api', '@/shared/api/**'],
                message: 'UI primitives must not call APIs. Pass data in as props.',
              },
            ],
          },
        ],
      },
    },
    ...features.map(name => ({
      files: [`src/features/${name}/**/*.{ts,tsx}`],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: `@/features/${name}`,
                message: `Do not import your own feature's index (circular). Use a relative or '@/features/${name}/...' path.`,
              },
            ],
            patterns: [
              {
                group: ['@/features/*/**', `!@/features/${name}/**`],
                message: `Import other features only through their public API: '@/features/<name>'.`,
              },
              noAppImports,
            ],
          },
        ],
      },
    })),
  ],
};
