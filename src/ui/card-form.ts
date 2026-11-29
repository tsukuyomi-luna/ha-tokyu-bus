import type { CardConfig } from "../domain/card-config";
import { ARRIVAL_UNIT, INTEGRATION_DOMAIN, SCHEDULE_DEVICE_CLASS } from "../domain/card-config";

type FieldName = keyof Pick<CardConfig, "entity" | "schedule_entity" | "title" | "route">;

type FormField = {
	name: FieldName;
	required: true;
	selector: Record<string, unknown>;
};

const LABELS = {
	entity: "到着見込みのセンサー（Arrival estimate）",
	schedule_entity: "発車予定のセンサー（Scheduled departure）",
	title: "区間の表示名",
	route: "系統の表示名",
} as const satisfies Record<FieldName, string>;

const HELPERS: Partial<Record<FieldName, string>> = {
	title: "例: 若林 → 渋谷駅",
	route: "例: 渋21",
};

/** HA はこの定義から標準のフォーム部品（ha-form）でビジュアルエディタを組み立てる */
export const CARD_FORM = {
	schema: [
		{
			name: "entity",
			required: true,
			selector: {
				entity: { filter: { integration: INTEGRATION_DOMAIN, unit_of_measurement: ARRIVAL_UNIT } },
			},
		},
		{
			name: "schedule_entity",
			required: true,
			selector: {
				entity: {
					filter: { integration: INTEGRATION_DOMAIN, device_class: SCHEDULE_DEVICE_CLASS },
				},
			},
		},
		{ name: "title", required: true, selector: { text: {} } },
		{ name: "route", required: true, selector: { text: {} } },
	] satisfies FormField[],
	computeLabel: ({ name }: { name: string }): string | undefined => lookup(LABELS, name),
	computeHelper: ({ name }: { name: string }): string | undefined => lookup(HELPERS, name),
};

function lookup(table: Partial<Record<FieldName, string>>, name: string): string | undefined {
	return Object.entries(table).find(([key]) => key === name)?.[1];
}
