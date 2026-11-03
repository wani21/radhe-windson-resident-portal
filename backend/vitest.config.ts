import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Each test file creates its own MongoMemoryServer instance. Running
    // files in parallel causes resource contention and test timeouts.
    // Sequential execution is slower but reliable for integration tests.
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
    // Set NODE_ENV=test so dotenv doesn't override it and the rate limiter
    // can skip rate limiting during test suites that make many API calls.
    env: {
      NODE_ENV: 'test',
    },
  },
});
