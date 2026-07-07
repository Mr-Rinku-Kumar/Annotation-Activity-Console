import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  setupFilesAfterEnv: ['@testing-library/jest-dom'],
  testPathIgnorePatterns: ['/node_modules/', '/.next/'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: { ...require('./tsconfig.json').compilerOptions, jsx: 'react-jsx' }, isolatedModules: true }],
  },
  transformIgnorePatterns: ['/node_modules/(?!(react-markdown|remark-.*|mdast-.*|unist-.*|micromark|decode-named-character-reference|character-entities|property-information|hast-util-.*|space-separated-tokens|comma-separated-tokens|bail|ccount|escape-string-regexp|markdown-table|zwitch)/)'],
};

export default config;
