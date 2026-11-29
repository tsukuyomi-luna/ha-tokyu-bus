import * as v from "valibot";

import type { EntityState } from "./bus-entity";

/** 統合のドメイン。HA のエンティティ登録情報では platform に入る */
export const INTEGRATION_DOMAIN = "tokyu_bus";

/** sensor.py の Arrival estimate の単位。同じ統合の他のセンサーと見分けるのに使う */
export const ARRIVAL_UNIT = "min";

/** sensor.py の Scheduled departure の device_class */
export const SCHEDULE_DEVICE_CLASS = "timestamp";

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

export type RegistryEntry = {
	platform?: string;
	device_id?: string;
};

export type StubConfig = Pick<CardConfig, "entity" | "schedule_entity" | "title" | "route">;

/** カードを追加したときの初期値。統合のセンサーがあれば、同じ区間の到着見込みと発車予定を選んでおく */
export function buildStubConfig(
	states: Record<string, EntityState | undefined>,
	entities: Record<string, RegistryEntry | undefined>,
): StubConfig {
	const ours = Object.entries(entities).filter(
		([, entry]) => entry?.platform === INTEGRATION_DOMAIN,
	);
	const arrival = ours.find(
		([entityId]) => states[entityId]?.attributes["unit_of_measurement"] === ARRIVAL_UNIT,
	);
	const schedule = ours.find(
		([entityId, entry]) =>
			states[entityId]?.attributes["device_class"] === SCHEDULE_DEVICE_CLASS &&
			entry?.device_id === arrival?.[1]?.device_id,
	);

	return {
		entity: arrival?.[0] ?? "",
		schedule_entity: schedule?.[0] ?? "",
		title: "乗車停留所 → 降車停留所",
		route: "系統名",
	};
}
