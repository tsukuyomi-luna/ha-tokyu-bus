import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";

import type { HomeAssistant } from "./tokyu-bus-card";
import { TokyuBusCard } from "./tokyu-bus-card";

// HMR でこのファイルが再評価されても二重登録で落ちないようにする
if (customElements.get("tokyu-bus-card") === undefined) {
	customElements.define("tokyu-bus-card", TokyuBusCard);
}

type Bus = { time_left: number; congestion_level: string };
type Stop = { name: string; status: string };

type Args = {
	/** カードの幅（px） */
	width: number;
	/** HA のセクション表示で固定する行数。"auto" は中身に合わせた高さ */
	rows: number | "auto";
	title: string;
	route: string;
	/** 描画した時点から発車予定までの秒数。undefined は時刻表センサーが値を持たない状態 */
	departureInSeconds: number | undefined;
	/** 接近情報を描画した時点の何秒前に取得したか */
	retrievedSecondsAgo: number;
	busUnavailable: boolean;
	buses: Bus[];
	stops: Stop[] | null;
};

const STOPS: Stop[] = [
	{ name: "上町", status: "PASSED" },
	{ name: "世田谷区役所入口", status: "PASSED" },
	{ name: "若林小学校", status: "NEXT" },
	{ name: "若林", status: "UNPASSED" },
	{ name: "三軒茶屋", status: "UNPASSED" },
	{ name: "渋谷駅", status: "UNPASSED" },
];

/** HA のセクション表示の1行の高さと、行の間隔 */
const ROW_PX = 56 + 8;
const GAP_PX = 8;

const meta = {
	title: "TokyuBusCard",
	args: {
		width: 480,
		rows: "auto",
		title: "若林 → 渋谷駅",
		route: "渋21",
		departureInSeconds: 6 * 60,
		retrievedSecondsAgo: 12,
		busUnavailable: false,
		buses: [{ time_left: 4, congestion_level: "NORMAL" }],
		stops: STOPS,
	},
	argTypes: {
		buses: { control: "object" },
		stops: { control: "object" },
	},
	render: (args) => {
		const card = new TokyuBusCard();

		card.setConfig({
			entity: "sensor.bus",
			schedule_entity: "sensor.schedule",
			title: args.title,
			route: args.route,
			grid_options: { rows: args.rows },
		});
		card.layout = "grid";
		card.hass = hass(args);

		// HA のセクション表示は、行数を固定したカードの外枠の高さを行数ぶんに決める
		const height = args.rows === "auto" ? "auto" : `${args.rows * ROW_PX - GAP_PX}px`;

		return html`<div style="width:${args.width}px;height:${height}">${card}</div>`;
	},
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<Args>;

export const Approaching: Story = {};

export const Crowded: Story = {
	args: { buses: [{ time_left: 1, congestion_level: "HIGH" }] },
};

export const DepartureFarAhead: Story = {
	args: { departureInSeconds: 3 * 60 * 60 },
};

export const DepartureNextDay: Story = {
	args: { departureInSeconds: 24 * 60 * 60 },
};

export const DeparturePassed: Story = {
	args: { departureInSeconds: -90 },
};

export const NoSchedule: Story = {
	args: { departureInSeconds: undefined },
};

export const NoApproachingBus: Story = {
	args: { buses: [] },
};

export const StopsUnknown: Story = {
	args: { stops: null },
};

export const Stale: Story = {
	args: { retrievedSecondsAgo: 10 * 60 },
};

export const Unavailable: Story = {
	args: { busUnavailable: true },
};

export const LongNames: Story = {
	args: {
		title: "東急田園都市線 三軒茶屋駅北口バスターミナル → 渋谷駅西口（渋谷マークシティ前）",
		route: "渋21・急行",
		stops: [
			{ name: "世田谷区役所入口（世田谷通り・国士舘大学前方面）", status: "PASSED" },
			{ name: "若林小学校前（環七通り交差点南側の仮設停留所）", status: "NEXT" },
			{ name: "三軒茶屋駅北口バスターミナル", status: "UNPASSED" },
		],
	},
};

export const ThreeRows: Story = {
	args: { rows: 3 },
};

export const FiveRows: Story = {
	args: { rows: 5 },
};

export const SevenRows: Story = {
	args: { rows: 7 },
};

export const HalfWidth: Story = {
	args: { width: 200 },
};

export const HalfWidthFourRows: Story = {
	args: { width: 200, rows: 4 },
};

function hass(args: Args): HomeAssistant {
	const nowMs = Date.now();

	return {
		entities: {},
		states: {
			"sensor.bus": {
				state: args.busUnavailable ? "unavailable" : String(args.buses[0]?.time_left ?? "unknown"),
				attributes: {
					retrieved_at: new Date(nowMs - args.retrievedSecondsAgo * 1_000).toISOString(),
					poll_seconds: 30,
					buses: args.buses,
					stops: args.stops,
				},
			},
			"sensor.schedule": {
				state:
					args.departureInSeconds === undefined
						? "unknown"
						: new Date(nowMs + args.departureInSeconds * 1_000).toISOString(),
				attributes: {},
			},
		},
	};
}
