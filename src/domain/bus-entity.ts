import * as v from "valibot";

const CONGESTION_LEVELS = ["LOW", "NORMAL", "HIGH", "UNCLEAR", "UNKNOWN"] as const;

const BusSchema = v.object({
	time_left: v.number(),
	congestion_level: v.picklist(CONGESTION_LEVELS),
});

const StopSchema = v.object({
	status: v.string(),
	stop: v.object({ name: v.string() }),
});

const BusAttributesSchema = v.object({
	retrieved_at: v.pipe(v.string(), v.isoTimestamp()),
	poll_seconds: v.number(),
	buses: v.array(BusSchema),
	stops: v.nullable(v.array(StopSchema)),
});

const TimestampSchema = v.pipe(v.string(), v.isoTimestamp());

export type BusAttributes = v.InferOutput<typeof BusAttributesSchema>;

export type CongestionLevel = (typeof CONGESTION_LEVELS)[number];

export type EntityState = {
	state: string;
	attributes: Record<string, unknown>;
};

export function readBusAttributes(entity: EntityState | undefined): BusAttributes | undefined {
	if (entity === undefined || entity.state === "unavailable") {
		return undefined;
	}

	// 再起動直後などは属性が揃わない状態が正常に起こるため、例外にせず「取得できない」表示にする
	const result = v.safeParse(BusAttributesSchema, entity.attributes);

	return result.success ? result.output : undefined;
}

export function readTimestampMs(entity: EntityState | undefined): number | undefined {
	const result = v.safeParse(TimestampSchema, entity?.state);

	return result.success ? Date.parse(result.output) : undefined;
}
