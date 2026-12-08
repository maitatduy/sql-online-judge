import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
    baseDirectory: __dirname,
});

const eslintConfig = [
    ...compat.extends("next/core-web-vitals", "next/typescript"),
    {
        files: ["**/*.test.ts", "**/*.test.tsx"],
        rules: {
            "no-restricted-syntax": [
                "error",
                {
                    selector:
                        "CallExpression[callee.object.name='vi'][callee.property.name='waitFor']",
                    message:
                        "Dùng waitFor của @testing-library/react để theo asyncUtilTimeout trong vitest.setup.ts.",
                },
            ],
        },
    },
    {
        ignores: [
            "node_modules/**",
            ".next/**",
            ".next-e2e/**",
            ".next-e2e-backend/**",
            "out/**",
            "build/**",
            "coverage/**",
            "test-results/**",
            "public/mockServiceWorker.js",
            "next-env.d.ts",
        ],
    },
];

export default eslintConfig;
