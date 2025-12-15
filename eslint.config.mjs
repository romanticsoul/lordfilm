import eslint from "@eslint/js"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import prettier from "eslint-config-prettier/flat"
import perfectionist from "eslint-plugin-perfectionist"
import { defineConfig, globalIgnores } from "eslint/config"
import tseslint from "typescript-eslint"

const nextConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
])

export default defineConfig([
  ...nextConfig,
  perfectionist.configs["recommended-natural"],
  eslint.configs["recommended"],
  tseslint.configs["strict"],
  tseslint.configs["stylistic"],
  prettier,
])
