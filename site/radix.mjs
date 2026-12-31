// Builds `radix.js` and `radix.d.ts`, what the parts stand on, after a change here or a new version of Radix or cmdk.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const radix = readdirSync(at("node_modules/@radix-ui")).map((each) => `@radix-ui/${each}`);

execFileSync(
	"node_modules/.bin/dts-bundle-generator",
	[
		"--no-check",
		"--project",
		"tsconfig.json",
		"--external-inlines",
		"radix-ui",
		"cmdk",
		...radix,
		"-o",
		at("../radix.d.ts"),
		"radix.ts",
	],
	{ cwd: at("."), stdio: ["ignore", "ignore", "inherit"] },
);
await build({
	absWorkingDir: at("."),
	entryPoints: ["radix.ts"],
	outfile: at("../radix.js"),
	bundle: true,
	format: "esm",
	target: "es2023",
	jsx: "automatic",
	minify: true,
	legalComments: "eof",
	external: ["react", "react-dom", "react/jsx-runtime"],
	define: { "process.env.NODE_ENV": '"production"' },
	logLevel: "warning",
});
