import nextVitals from 'eslint-config-next/core-web-vitals';

// Next's own rules, with the ones search engines care about made errors, so
// `npm run check` fails on them: an <img> instead of next/image, an image
// without alt text.
const config = [
  ...nextVitals,
  {
    rules: {
      '@next/next/no-img-element': 'error',
      'jsx-a11y/alt-text': 'error',
    },
  },
  { ignores: ['.next/**', '.next-test/**', 'next-env.d.ts'] },
];

export default config;
