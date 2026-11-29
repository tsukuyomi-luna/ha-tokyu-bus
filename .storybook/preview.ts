import type { Preview } from "@storybook/web-components-vite";
import { html } from "lit";

// カードが参照する HA のテーマ変数だけを、HA の既定テーマに近い値で与える
const THEMES = {
	light: {
		"--primary-color": "#03a9f4",
		"--text-primary-color": "#fff",
		"--primary-text-color": "#212121",
		"--secondary-text-color": "#727272",
		"--divider-color": "rgba(0, 0, 0, 0.12)",
		"--card-background-color": "#fff",
		"--error-color": "#db4437",
		background: "#fafafa",
	},
	dark: {
		"--primary-color": "#03a9f4",
		"--text-primary-color": "#fff",
		"--primary-text-color": "#e1e1e1",
		"--secondary-text-color": "#9b9b9b",
		"--divider-color": "rgba(225, 225, 225, 0.12)",
		"--card-background-color": "#1c1c1c",
		"--error-color": "#ef5350",
		background: "#111",
	},
} as const;

type ThemeName = keyof typeof THEMES;

function isThemeName(value: unknown): value is ThemeName {
	return typeof value === "string" && Object.hasOwn(THEMES, value);
}

const preview: Preview = {
	globalTypes: {
		theme: {
			description: "HA のテーマ",
			toolbar: {
				icon: "mirror",
				items: [
					{ value: "light", title: "ライト" },
					{ value: "dark", title: "ダーク" },
				],
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: { theme: "light" },
	parameters: { layout: "fullscreen" },
	decorators: [
		(story, { globals }) => {
			const theme = THEMES[isThemeName(globals["theme"]) ? globals["theme"] : "light"];
			const style = Object.entries(theme)
				.map(([name, value]) => `${name}:${value}`)
				.join(";");

			return html`
				<div style="${style};min-height:100vh;padding:16px;font-family:Roboto,sans-serif">
					${story()}
				</div>
			`;
		},
	],
};

export default preview;
