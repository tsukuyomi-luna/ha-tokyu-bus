import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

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
						// GitHub Actions のランナーに入っている Chrome を使い、Playwright のブラウザーをダウンロードしない
						provider: playwright({ launchOptions: { channel: "chrome" } }),
						headless: true,
						instances: [{ browser: "chromium" }],
					},
				},
			},
		],
	},
});
