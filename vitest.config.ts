import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// CI ではランナーに入っている Chrome を使い、Playwright のブラウザーのダウンロードを省く
const CI = process.env["CI"] === "true";

export default defineConfig({
	test: {
		projects: [
			{
				test: {
					name: "domain",
					include: ["src/domain/**/*.test.ts"],
				},
			},
			{
				test: {
					name: "ui",
					include: ["src/ui/**/*.test.ts"],
					browser: {
						enabled: true,
						provider: playwright({ launchOptions: CI ? { channel: "chrome" } : {} }),
						headless: true,
						instances: [{ browser: "chromium" }],
					},
				},
			},
		],
	},
});
