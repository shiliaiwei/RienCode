import tsParser from "@typescript-eslint/parser";
import hooks from "eslint-plugin-react-hooks";
import next from "@next/eslint-plugin-next";

const safeRules = {
  "no-eval": "error",
  "no-implied-eval": "error",
  "no-new-func": "error",
  "no-debugger": "error",
  "no-dupe-keys": "error",
  "no-unsafe-finally": "error",
};
export default [
  { linterOptions: { reportUnusedDisableDirectives: "off" } },
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "public/**", "drizzle/meta/**"] },
  { files: ["**/*.{js,mjs,cjs}"], rules: safeRules },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser: tsParser, parserOptions: { ecmaVersion: "latest", sourceType: "module", ecmaFeatures: { jsx: true } } },
    plugins: { "react-hooks": hooks, "@next/next": next },
    rules: { ...safeRules, "react-hooks/rules-of-hooks": "error", "react-hooks/exhaustive-deps": "warn", "@next/next/no-img-element": "off" },
  },
];
