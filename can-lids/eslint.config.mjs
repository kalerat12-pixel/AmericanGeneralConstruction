import next from "eslint-config-next";

const config = [
  { ignores: ["src/generated/**", ".next/**", "node_modules/**", "public/**", "storage/**"] },
  ...next,
];
export default config;
