import type { Config } from 'jest'

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: {
        module: 'commonjs',
        esModuleInterop: true,
      },
    }],
  },
  moduleNameMapper: {
    '^@musical-vibe/shared-types$': '<rootDir>/../../packages/shared-types/src/index.ts',
  },
  testTimeout: 60000,
  clearMocks: true,
  maxWorkers: 1,
}

export default config
