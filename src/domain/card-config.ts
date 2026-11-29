import * as v from "valibot";

const CardConfigSchema = v.object({
	entity: v.string(),
	schedule_entity: v.string(),
	title: v.string(),
	route: v.string(),
	// セクション表示で利用者が決めたカードの大きさ。HA がカード自身の設定と一緒に渡してくる
	grid_options: v.optional(
		v.object({ rows: v.optional(v.union([v.number(), v.literal("auto")])) }),
	),
});

export type CardConfig = v.InferOutput<typeof CardConfigSchema>;

class CardConfigError extends Error {
	constructor(message: string, options?: ErrorOptions) {
		super(message, options);
		this.name = "CardConfigError";
	}
}

export function parseCardConfig(input: unknown): CardConfig {
	const result = v.safeParse(CardConfigSchema, input);

	if (!result.success) {
		throw new CardConfigError(`Invalid card configuration: ${v.summarize(result.issues)}.`);
	}

	return result.output;
}
