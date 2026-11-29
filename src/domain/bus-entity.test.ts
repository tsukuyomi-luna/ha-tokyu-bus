import { describe, expect, it } from "vitest";

import { readBusAttributes, readTimestampMs } from "./bus-entity";

describe("readBusAttributes", () => {
	it("連携が出力する属性を読み取る", () => {
		const attributes = {
			retrieved_at: "2026-09-30T08:00:00.123456+00:00",
			poll_seconds: 30,
			buses: [{ time_left: 4, congestion_level: "LOW" }],
			stops: null,
			scheduled_departure: "2026-09-30T08:10:00+00:00",
		};

		expect(readBusAttributes({ state: "4", attributes })).toMatchObject({ poll_seconds: 30 });
	});

	it.each([
		{ title: "エンティティがない", entity: undefined },
		{ title: "利用不可", entity: { state: "unavailable", attributes: {} } },
		{ title: "属性が欠けている", entity: { state: "4", attributes: { buses: [] } } },
	])("$title なら読み取れない", ({ entity }) => {
		expect(readBusAttributes(entity)).toBeUndefined();
	});
});

describe("readTimestampMs", () => {
	it("タイムスタンプセンサーの状態を時刻にする", () => {
		expect(readTimestampMs({ state: "2026-09-30T08:10:00+00:00", attributes: {} })).toBe(
			Date.parse("2026-09-30T08:10:00Z"),
		);
	});

	it("時刻でない状態は読み取れない", () => {
		expect(readTimestampMs({ state: "unknown", attributes: {} })).toBeUndefined();
	});
});
