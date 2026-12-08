import { defineConfig } from "tsdown";
import { packageConfig } from "../../tsdown.base.ts";

export default defineConfig(
	packageConfig({
		entry: ["src/index.ts"],
		// Layout templates are source files: `init` copies them, and docvia.dev imports the same ones.
		exports: {
			bin: false,
			customExports: (exports) => ({
				...exports,
				"./templates/*": "./templates/*",
			}),
		},
	}),
);
