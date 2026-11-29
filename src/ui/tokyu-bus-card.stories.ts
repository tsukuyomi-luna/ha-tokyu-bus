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

const meta = {
	title: "TokyuBusCard",
	args: {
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
	decorators: [(story) => html`<div style="max-width:480px">${story()}</div>`],
	render: (args) => {
		const card = new TokyuBusCard();

		card.setConfig({
			entity: "sensor.bus",
			schedule_entity: "sensor.schedule",
			title: args.title,
			route: args.route,
		});
		card.hass = hass(args);

		return card;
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

function hass(args: Args): HomeAssistant {
	const nowMs = Date.now();

	return {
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
