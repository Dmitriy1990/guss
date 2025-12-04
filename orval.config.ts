import { defineConfig } from 'orval';

const SPEC_URL = 'http://v2991160.hosted-by-vdsina.ru/docs/json';

export default defineConfig({
  guss: {
    input: {
      target: SPEC_URL,
    },
    output: {
      target: 'src/generated/gussApi.ts',
      schemas: 'src/generated/model',
      mode: 'single',
      client: 'fetch',
      clean: true,
      override: {
        fetch: {
          includeHttpResponseReturnType: false,
        },
        mutator: {
          path: './src/api/orvalFetcher.ts',
          name: 'orvalFetcher',
        },
      },
    },
  },
});

