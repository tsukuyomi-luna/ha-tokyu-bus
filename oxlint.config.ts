import { shun_shobon } from "@shun-shobon/oxlint-config";
import type { OxlintOverride } from "oxlint";

const restrict = (files: string, forbidden: string[]): OxlintOverride => ({
	files: [files],
	rules: {
		"no-restricted-imports": [
			"error",
			{
				patterns: [
					{
						group: forbidden,
						message:
							"レイヤーの依存方向に反します。AGENTS.md の「ディレクトリ構成」を参照してください",
					},
				],
			},
		],
	},
});

export default shun_shobon(
	{ ignores: ["custom_components/tokyu_bus/frontend/**", "storybook-static/**"] },
	{
		overrides: [
			restrict("src/domain/**", ["**/ui/**", "**/entrypoints/**", "lit", "lit/*"]),
			restrict("src/ui/**", ["**/entrypoints/**"]),
		],
	},
);
