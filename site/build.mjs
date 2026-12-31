// Builds the demo into `dist/`: this plugin's own code with `pi.tsx` in Pi Roam's place, and three themes to put on it.
// Pierre Dark comes from a checkout of pi-roam-stuff, at PI_ROAM_STUFF or beside this one.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const pierre = resolve(process.env.PI_ROAM_STUFF ?? at("../../pi-roam-stuff"), "plugins/pierre-theme");

/** Runs a theme's own file for its sheet. */
async function sheetOf(entry, name, loadedFrom) {
	const { outputFiles } = await build({
		...entry,
		bundle: true,
		format: "esm",
		write: false,
		logLevel: "warning",
		tsconfigRaw: {},
	});
	const theme = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`);
	const sheet = theme[name];
	if (sheet === undefined) throw new Error(`${loadedFrom} has no ${name}`);
	return typeof sheet === "function" ? sheet() : sheet;
}

rmSync(at("dist"), { recursive: true, force: true });
mkdirSync(at("dist/themes"), { recursive: true });

const guide = readFileSync(at("../docs/themes.md"), "utf8");
const moss = /`sheet\.ts`:\n\n```ts\n([\s\S]*?)```/.exec(guide)?.[1];
if (moss === undefined) throw new Error("docs/themes.md has no sheet.ts");
writeFileSync(
	at("dist/themes/moss.css"),
	await sheetOf({ stdin: { contents: moss, loader: "ts" } }, "sheet", "docs/themes.md"),
);

const fonts = readFileSync(`${pierre}/fonts.css`, "utf8").replaceAll("./fonts/", "../fonts/");
writeFileSync(
	at("dist/themes/pierre.css"),
	fonts + (await sheetOf({ entryPoints: [`${pierre}/sheet.ts`] }, "themeSheet", pierre)),
);
cpSync(`${pierre}/fonts`, at("dist/fonts"), { recursive: true });

await build({
	absWorkingDir: at("."),
	entryPoints: { app: "main.tsx" },
	outdir: at("dist"),
	bundle: true,
	format: "esm",
	target: "es2023",
	jsx: "automatic",
	minify: true,
	legalComments: "eof",
	define: { "process.env.NODE_ENV": '"production"' },
	alias: {
		// One React for the page and the plugin, whose files are outside this folder.
		react: at("node_modules/react"),
		"react-dom": at("node_modules/react-dom"),
		"@earendil-works/pi-roam/v1": at("pi.tsx"),
		"@earendil-works/pi-roam/v1/web": at("pi.tsx"),
		"@earendil-works/pi-roam/v1/web/chrome": at("pi.tsx"),
		"@earendil-works/pi-roam/v1/web/preferences": at("pi.tsx"),
	},
	tsconfigRaw: { compilerOptions: { jsx: "react-jsx" } },
	logLevel: "warning",
});
cpSync(at("index.html"), at("dist/index.html"));
