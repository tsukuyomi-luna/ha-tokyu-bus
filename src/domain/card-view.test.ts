import { describe, expect, it } from "vitest";

import type { BusAttributes } from "./bus-entity";
import { buildCardView, formatCountdown } from "./card-view";

const NOW_MS = Date.parse("2026-09-30T08:00:00+09:00");

describe("buildCardView", () => {
	it("最新の接近情報から到着見込み・混雑・前後の停留所を表示する", () => {
		const view = buildCardView({ bus: bus(), departureMs: NOW_MS + 180_000, nowMs: NOW_MS });

		expect(view).toMatchObject({
			clock: "08:03",
			countdown: "あと3:00",
			arrival: "約4分",
			congestion: "混雑",
			updated: "0秒前に取得",
			notice: "",
			startEnabled: true,
		});
		expect(view.stops).toStrictEqual([
			{ kind: "passed", label: "前の停留所 · 通過" },
			{ kind: "next", label: "次の停留所 · 次" },
			{ kind: "upcoming", label: "その次" },
		]);
	});

	it("取得から更新間隔の3倍を超えた情報は古いとみなし、発車予定も隠す", () => {
		const view = buildCardView({
			bus: bus({ retrieved_at: new Date(NOW_MS - 180_000).toISOString() }),
			departureMs: NOW_MS + 180_000,
			nowMs: NOW_MS,
		});

		expect(view).toMatchObject({
			clock: "—",
			countdown: "",
			arrival: "情報なし",
			updated: "更新できていません",
			stops: [],
			notice: "接近情報を取得できません",
			startEnabled: false,
		});
	});

	it("更新間隔が短くても取得から120秒までは最新とみなす", () => {
		const view = buildCardView({
			bus: bus({ retrieved_at: new Date(NOW_MS - 120_000).toISOString(), poll_seconds: 30 }),
			departureMs: NOW_MS + 180_000,
			nowMs: NOW_MS,
		});

		expect(view.updated).toBe("120秒前に取得");
	});

	it("接近中のバスがなければその旨を表示する", () => {
		const view = buildCardView({
			bus: bus({ buses: [], stops: [] }),
			departureMs: NOW_MS + 180_000,
			nowMs: NOW_MS,
		});

		expect(view).toMatchObject({ arrival: "情報なし", congestion: "—", notice: "接近情報なし" });
	});

	it("バスはあるが停留所の位置が取れていなければその旨を表示する", () => {
		const view = buildCardView({
			bus: bus({ stops: null }),
			departureMs: NOW_MS + 180_000,
			nowMs: NOW_MS,
		});

		expect(view.notice).toBe("停留所位置は未取得");
	});

	it.each([
		{ remainingSeconds: 0, enabled: false, hint: "" },
		{ remainingSeconds: 7_200, enabled: true, hint: "" },
		{ remainingSeconds: 7_201, enabled: false, hint: "発車予定の2時間前から表示できます" },
	])(
		"発車まで $remainingSeconds 秒ならスマホ表示の開始可否は $enabled",
		({ remainingSeconds, enabled, hint }) => {
			const view = buildCardView({
				bus: bus(),
				departureMs: NOW_MS + remainingSeconds * 1_000,
				nowMs: NOW_MS,
			});

			expect(view.startEnabled).toBe(enabled);
			expect(view.startHint).toBe(hint);
		},
	);
});

describe("formatCountdown", () => {
	it.each([
		{ remainingSeconds: -1, sameDay: true, expected: "予定時刻を過ぎました" },
		{ remainingSeconds: 60, sameDay: false, expected: "翌日以降" },
		{ remainingSeconds: 3_599, sameDay: true, expected: "あと59:59" },
		{ remainingSeconds: 3_660, sameDay: true, expected: "あと1時間1分" },
	])("残り $remainingSeconds 秒は「$expected」", ({ remainingSeconds, sameDay, expected }) => {
		expect(formatCountdown(remainingSeconds, sameDay)).toBe(expected);
	});
});

function bus(overrides: Partial<BusAttributes> = {}): BusAttributes {
	return {
		retrieved_at: new Date(NOW_MS).toISOString(),
		poll_seconds: 30,
		buses: [{ time_left: 4, congestion_level: "HIGH" }],
		stops: [
			{ status: "PASSED", stop: { name: "前の停留所" } },
			{ status: "NEXT", stop: { name: "次の停留所" } },
			{ status: "UNPASSED", stop: { name: "その次" } },
		],
		...overrides,
	};
}
