import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  ...nextVitals,
  ...nextTypescript,
  // New in this config version. It flags long-standing effects that work as written,
  // so it is off until they are reworked on purpose.
  { rules: { 'react-hooks/set-state-in-effect': 'off' } },
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts'] },
];

export default config;
