import { defineConfig } from "tsdown";

export default defineConfig({
	entry: { "tokyu-bus-card": "src/entrypoints/tokyu-bus-card.ts" },
	outDir: "www",
	platform: "browser",
	target: "es2022",
	format: "esm",
	// HA はこのファイル1つだけを読み込むため、実行時依存も同梱する
	deps: { alwaysBundle: ["valibot"], onlyBundle: ["valibot"] },
});
