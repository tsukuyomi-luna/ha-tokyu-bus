import minifyHtmlLiterals from "@lit-labs/rollup-plugin-minify-html-literals";
import { defineConfig } from "tsdown";

export default defineConfig({
	entry: { "tokyu-bus-card": "src/entrypoints/tokyu-bus-card.ts" },
	outDir: "custom_components/tokyu_bus/frontend",
	platform: "browser",
	target: "es2022",
	format: "esm",
	minify: true,
	// JS の minify はテンプレートリテラルの中身を変えないため、Lit の css・html は別に縮める
	plugins: [minifyHtmlLiterals({ include: ["src/**/*.ts"], failOnError: true })],
	// HA はこのファイル1つだけを読み込むため、実行時依存も同梱する
	deps: {
		alwaysBundle: ["lit", "valibot"],
		onlyBundle: ["@lit/reactive-element", "lit", "lit-element", "lit-html", "valibot"],
	},
});
