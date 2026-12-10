import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  { ignores: ["out_contracts/**", "cache/**"] },
];

export default config;
