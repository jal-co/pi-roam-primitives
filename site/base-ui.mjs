// Builds `base-ui.js` and `base-ui.d.ts`, what the parts stand on, after a change here or a new version of Base UI or cmdk.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));

/** What the bundle leaves out: a dialog that only cmdk's own `Command.Dialog` draws, and what React has itself since 19. */
const lean = {
	name: "lean",
	setup(bundling) {
		const stand = (filter, contents) => {
			bundling.onResolve({ filter }, ({ path }) => ({ path, namespace: "lean", pluginData: contents }));
		};
		stand(/^@radix-ui\/react-dialog$/, "export const Root = null, Portal = null, Overlay = null, Content = null;");
		stand(/^use-sync-external-store\/shim$/, 'export { useSyncExternalStore } from "react";');
		stand(/^use-sync-external-store\/shim\/with-selector$/, "export const useSyncExternalStoreWithSelector = null;");
		bundling.onLoad({ filter: /.*/, namespace: "lean" }, ({ pluginData }) => ({
			contents: pluginData,
			resolveDir: at("."),
		}));
	},
};

execFileSync(
	"node_modules/.bin/dts-bundle-generator",
	[
		"--no-check",
		"--project",
		"tsconfig.json",
		"--external-inlines",
		"@base-ui/react",
		"@base-ui/utils",
		"@floating-ui/react-dom",
		"@floating-ui/dom",
		"@floating-ui/core",
		"@floating-ui/utils",
		"cmdk",
		"@radix-ui/react-dialog",
		"@radix-ui/react-primitive",
		"-o",
		at("../base-ui.d.ts"),
		"base-ui.ts",
	],
	{ cwd: at("."), stdio: ["ignore", "ignore", "inherit"] },
);
const licences = ["@base-ui/react", "@floating-ui/dom", "cmdk"].map((name) => {
	const file = name === "cmdk" ? "LICENSE.md" : "LICENSE";
	return `/*! ${name}\n${readFileSync(at(`node_modules/${name}/${file}`), "utf8").trim()}\n*/`;
});
await build({
	absWorkingDir: at("."),
	entryPoints: ["base-ui.ts"],
	outfile: at("../base-ui.js"),
	bundle: true,
	format: "esm",
	target: "es2023",
	jsx: "automatic",
	minify: true,
	legalComments: "eof",
	external: ["react", "react-dom", "react/jsx-runtime"],
	define: { "process.env.NODE_ENV": '"production"' },
	logLevel: "warning",
	footer: { js: licences.join("\n") },
	plugins: [lean],
});
