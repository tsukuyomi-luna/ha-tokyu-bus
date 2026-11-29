import type { BusAttributes, CongestionLevel } from "./bus-entity";

const TIME_ZONE = "Asia/Tokyo";

/** 更新間隔が短くても、1回の取得失敗だけで古いと判定しないための下限 */
const STALE_MIN_SECONDS = 120;

/** 2回続けて取得に失敗するまでは最新として扱う */
const STALE_POLL_MULTIPLIER = 3;

/** スマホのライブアクティビティは iOS の制約で長時間表示できないため、発車2時間前から開始を許可する */
const START_WINDOW_SECONDS = 7_200;

const CONGESTION_LABELS = {
	LOW: "空いている",
	NORMAL: "普通",
	HIGH: "混雑",
	UNCLEAR: "不明",
	UNKNOWN: "不明",
} as const satisfies Record<CongestionLevel, string>;

const CLOCK_FORMAT = new Intl.DateTimeFormat("ja-JP", {
	timeZone: TIME_ZONE,
	hour: "2-digit",
	minute: "2-digit",
});

const DATE_FORMAT = new Intl.DateTimeFormat("ja-JP", {
	timeZone: TIME_ZONE,
	dateStyle: "short",
});

type StopKind = "next" | "passed" | "upcoming";

const STOP_SUFFIXES = {
	next: " · 次",
	passed: " · 通過",
	upcoming: "",
} as const satisfies Record<StopKind, string>;

export type StopView = {
	kind: StopKind;
	label: string;
};

export type CardView = {
	clock: string;
	countdown: string;
	arrival: string;
	congestion: string;
	updated: string;
	stops: StopView[];
	notice: string;
	startEnabled: boolean;
	startHint: string;
};

export type CardViewInput = {
	bus: BusAttributes | undefined;
	departureMs: number | undefined;
	nowMs: number;
};

export function buildCardView({ bus, departureMs, nowMs }: CardViewInput): CardView {
	const fresh = bus !== undefined && isFresh(bus, nowMs) ? bus : undefined;
	const departure = fresh === undefined ? undefined : departureMs;
	const remainingSeconds =
		departure === undefined ? undefined : Math.ceil((departure - nowMs) / 1_000);
	const nextBus = fresh?.buses[0];
	const stops = fresh === undefined ? [] : visibleStops(fresh.stops ?? []);

	return {
		clock: departure === undefined ? "—" : CLOCK_FORMAT.format(departure),
		countdown:
			departure === undefined || remainingSeconds === undefined
				? ""
				: formatCountdown(remainingSeconds, isSameDay(departure, nowMs)),
		arrival: nextBus === undefined ? "情報なし" : `約${nextBus.time_left}分`,
		congestion: nextBus === undefined ? "—" : CONGESTION_LABELS[nextBus.congestion_level],
		updated:
			fresh === undefined
				? "更新できていません"
				: `${Math.max(0, Math.floor(ageSeconds(fresh, nowMs)))}秒前に取得`,
		stops,
		notice: buildNotice(fresh, stops),
		startEnabled:
			remainingSeconds !== undefined &&
			remainingSeconds > 0 &&
			remainingSeconds <= START_WINDOW_SECONDS,
		startHint:
			remainingSeconds !== undefined && remainingSeconds > START_WINDOW_SECONDS
				? "発車予定の2時間前から表示できます"
				: "",
	};
}

function ageSeconds(bus: BusAttributes, nowMs: number): number {
	return (nowMs - Date.parse(bus.retrieved_at)) / 1_000;
}

function isFresh(bus: BusAttributes, nowMs: number): boolean {
	const limit = Math.max(STALE_MIN_SECONDS, bus.poll_seconds * STALE_POLL_MULTIPLIER);

	return ageSeconds(bus, nowMs) <= limit;
}

function isSameDay(aMs: number, bMs: number): boolean {
	return DATE_FORMAT.format(aMs) === DATE_FORMAT.format(bMs);
}

export function formatCountdown(remainingSeconds: number, sameDay: boolean): string {
	if (remainingSeconds < 0) {
		return "予定時刻を過ぎました";
	}

	if (!sameDay) {
		return "翌日以降";
	}

	if (remainingSeconds >= 3_600) {
		const hours = Math.floor(remainingSeconds / 3_600);
		const minutes = Math.floor((remainingSeconds % 3_600) / 60);

		return `あと${hours}時間${minutes}分`;
	}

	const minutes = Math.floor(remainingSeconds / 60);
	const seconds = String(remainingSeconds % 60).padStart(2, "0");

	return `あと${minutes}:${seconds}`;
}

function visibleStops(stops: NonNullable<BusAttributes["stops"]>): StopView[] {
	const nextIndex = stops.findIndex((stop) => stop.status === "NEXT");

	if (nextIndex === -1) {
		return [];
	}

	return stops.slice(Math.max(0, nextIndex - 1), nextIndex + 3).map((stop) => {
		const kind = stopKind(stop.status);

		return { kind, label: `${stop.stop.name}${STOP_SUFFIXES[kind]}` };
	});
}

function stopKind(status: string): StopKind {
	switch (status) {
		case "NEXT": {
			return "next";
		}
		case "PASSED": {
			return "passed";
		}
		default: {
			return "upcoming";
		}
	}
}

function buildNotice(bus: BusAttributes | undefined, stops: StopView[]): string {
	if (bus === undefined) {
		return "接近情報を取得できません";
	}

	if (bus.buses.length === 0) {
		return "接近情報なし";
	}

	return stops.length === 0 ? "停留所位置は未取得" : "";
}
