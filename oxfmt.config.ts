import { shun_shobon } from "@shun-shobon/oxfmt-config";

export default shun_shobon(
	{},
	{ ignorePatterns: ["mise.lock", "pnpm-lock.yaml", "uv.lock", "www/", "storybook-static/"] },
);
