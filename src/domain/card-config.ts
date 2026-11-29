import * as v from "valibot";

const CardConfigSchema = v.object({
	entity: v.string(),
	schedule_entity: v.string(),
	title: v.string(),
	route: v.string(),
	start_script: v.optional(v.string()),
	stop_script: v.optional(v.string()),
	test_script: v.optional(v.string()),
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
