import eslint from '@eslint/js'
import ts from 'typescript-eslint'
export default ts.config(
  { ignores: ['**/android/**', '**/dist/**', '**/.expo/**', '**/node_modules/**'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [eslint.configs.recommended, ...ts.configs.recommended],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  { files: ['**/*.{cjs,js,mjs}'], rules: { 'no-unused-vars': 'error', 'no-unreachable': 'error' } },
)
