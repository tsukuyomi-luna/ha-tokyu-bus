import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

import type { HomeAssistant } from "./tokyu-bus-card";
import { TokyuBusCard } from "./tokyu-bus-card";

const CONFIG = {
	entity: "sensor.bus",
	schedule_entity: "sensor.schedule",
	title: "テスト停留所 → ターミナル",
	route: "系統名",
};

beforeAll(() => {
	customElements.define("tokyu-bus-card", TokyuBusCard);
	document.body.style.cssText =
		"margin:12px;font:16px sans-serif;--primary-color:#34766a;--divider-color:#ccc;--secondary-text-color:#666;--ha-card-background:#fff;--primary-text-color:#222";
});

afterEach(() => {
	document.body.replaceChildren();
	vi.restoreAllMocks();
});

describe("TokyuBusCard", () => {
	it.each([320, 390, 800])("幅 %ipx でも横にはみ出さない", async (width) => {
		await mount(CONFIG, hass());

		await page.viewport(width, 850);

		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
	});

	it("接近情報と前後の停留所を表示する", async () => {
		const card = await mount(CONFIG, hass());

		expect(text(card, ".arrival")).toBe("約4分");
		expect(text(card, ".crowd")).toBe("混雑");
		expect(card.shadowRoot?.querySelectorAll(".track li")).toHaveLength(3);
	});

	it("停留所名を HTML として解釈しない", async () => {
		const card = await mount(CONFIG, hass({ nextStopName: "<img src=x onerror=alert(1)>" }));

		expect(card.shadowRoot?.querySelector("img")).toBeNull();
		expect(text(card, ".track .next span:last-child")).toBe("<img src=x onerror=alert(1)> · 次");
	});

	it("行数を固定した枠では、発車予定と到着見込みを残して収まるまで表示を減らす", async () => {
		const card = await mount({ ...CONFIG, grid_options: { rows: 3 } }, hass(), {
			layout: "grid",
			box: "width:320px;height:184px",
		});

		expect(visible(card, ".clock")).toBe(true);
		expect(visible(card, ".arrival")).toBe(true);
		expect(visible(card, ".crowd")).toBe(false);
		expect(visible(card, ".track")).toBe(false);
		expect(element(card, ".wrap").offsetHeight).toBeLessThanOrEqual(
			element(card, "ha-card").clientHeight,
		);
	});

	it("高さが中身で決まるときは表示を減らさない", async () => {
		const card = await mount({ ...CONFIG, grid_options: { rows: "auto" } }, hass(), {
			layout: "grid",
			box: "width:320px",
		});

		expect(visible(card, ".crowd")).toBe(true);
		expect(card.shadowRoot?.querySelectorAll(".track li")).toHaveLength(3);
	});

	it("ビジュアルエディタの項目を埋めた設定と追加時の初期値を、カードが受け付ける", () => {
		const card = new TokyuBusCard();
		const filled = Object.fromEntries(
			TokyuBusCard.getConfigForm().schema.map(({ name }) => [name, "x"]),
		);

		expect(() => {
			card.setConfig(filled);
			card.setConfig(TokyuBusCard.getStubConfig(hass()));
		}).not.toThrow();
	});

	it("必須の設定がなければ設定エラーを投げる", () => {
		const card = new TokyuBusCard();

		expect(() => {
			card.setConfig({ entity: "sensor.bus" });
		}).toThrow(/^Invalid card configuration: /u);
	});

	it("画面から外れたら毎秒の再描画を止める", async () => {
		const setIntervalSpy = vi.spyOn(globalThis, "setInterval");
		const clearIntervalSpy = vi.spyOn(globalThis, "clearInterval");
		const card = await mount(CONFIG, hass());

		card.remove();

		expect(clearIntervalSpy).toHaveBeenCalledWith(setIntervalSpy.mock.results[0]?.value);
	});
});

async function mount(
	config: Record<string, unknown>,
	home: HomeAssistant,
	{ layout, box = "" }: { layout?: string; box?: string } = {},
): Promise<TokyuBusCard> {
	const card = new TokyuBusCard();
	const container = document.createElement("div");

	card.setConfig(config);
	card.hass = home;
	card.layout = layout;
	container.style.cssText = box;
	container.append(card);
	document.body.append(container);
	await card.updateComplete;

	return card;
}

function hass({ nextStopName = "次の停留所" }: { nextStopName?: string } = {}): HomeAssistant {
	return {
		entities: {},
		states: {
			"sensor.bus": {
				state: "4",
				attributes: {
					retrieved_at: new Date().toISOString(),
					poll_seconds: 30,
					buses: [{ time_left: 4, congestion_level: "HIGH" }],
					stops: [
						{ name: "前の停留所", status: "PASSED" },
						{ name: nextStopName, status: "NEXT" },
						{ name: "その次", status: "UNPASSED" },
					],
				},
			},
			"sensor.schedule": { state: new Date(Date.now() + 180_000).toISOString(), attributes: {} },
		},
	};
}

function element(card: TokyuBusCard, selector: string): HTMLElement {
	const found = card.shadowRoot?.querySelector(selector);

	if (!(found instanceof HTMLElement)) {
		throw new TypeError(`Missing element ${selector}.`);
	}

	return found;
}

function visible(card: TokyuBusCard, selector: string): boolean {
	return element(card, selector).getClientRects().length > 0;
}

function text(card: TokyuBusCard, selector: string): string {
	return card.shadowRoot?.querySelector(selector)?.textContent ?? "";
}
