import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

import type { HomeAssistant } from "./tokyu-bus-card";
import { TokyuBusCard } from "./tokyu-bus-card";

const CONFIG = {
	entity: "sensor.bus",
	schedule_entity: "sensor.schedule",
	title: "テスト停留所 → ターミナル",
	route: "系統名",
	start_script: "script.start",
	stop_script: "script.stop",
	test_script: "script.test",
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

	it("ボタンに設定したスクリプトを実行する", async () => {
		const callService = vi.fn<HomeAssistant["callService"]>().mockResolvedValue(undefined);
		const card = await mount(CONFIG, hass({ callService }));

		button(card, ".start").click();
		button(card, ".test").click();

		expect(callService.mock.calls).toStrictEqual([
			["script", "turn_on", { entity_id: "script.start" }],
			["script", "turn_on", { entity_id: "script.test" }],
		]);
	});

	it("スクリプトの実行に失敗したらカードに伝える", async () => {
		const callService = vi.fn<HomeAssistant["callService"]>().mockRejectedValue(new Error("boom"));
		const card = await mount(CONFIG, hass({ callService }));

		button(card, ".stop").click();

		await expect.poll(() => text(card, ".error")).toBe("送信できませんでした");
	});

	it("スクリプトを設定していないボタンは隠す", async () => {
		const card = await mount(
			{ ...CONFIG, start_script: undefined, test_script: undefined },
			hass(),
		);

		expect(button(card, ".start").hidden).toBe(true);
		expect(button(card, ".test").hidden).toBe(true);
		expect(button(card, ".stop").hidden).toBe(false);
	});

	it("停留所名を HTML として解釈しない", async () => {
		const card = await mount(CONFIG, hass({ nextStopName: "<img src=x onerror=alert(1)>" }));

		expect(card.shadowRoot?.querySelector("img")).toBeNull();
		expect(text(card, ".track .next span:last-child")).toBe("<img src=x onerror=alert(1)> · 次");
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

async function mount(config: Record<string, unknown>, home: HomeAssistant): Promise<TokyuBusCard> {
	const card = new TokyuBusCard();

	card.setConfig(config);
	card.hass = home;
	document.body.append(card);
	await card.updateComplete;

	return card;
}

function hass({
	callService = vi.fn<HomeAssistant["callService"]>(),
	nextStopName = "次の停留所",
}: {
	callService?: HomeAssistant["callService"];
	nextStopName?: string;
} = {}): HomeAssistant {
	return {
		callService,
		states: {
			"sensor.bus": {
				state: "4",
				attributes: {
					retrieved_at: new Date().toISOString(),
					poll_seconds: 30,
					buses: [{ time_left: 4, congestion_level: "HIGH" }],
					stops: [
						{ status: "PASSED", stop: { name: "前の停留所" } },
						{ status: "NEXT", stop: { name: nextStopName } },
						{ status: "UNPASSED", stop: { name: "その次" } },
					],
				},
			},
			"sensor.schedule": { state: new Date(Date.now() + 180_000).toISOString(), attributes: {} },
		},
	};
}

function text(card: TokyuBusCard, selector: string): string {
	return card.shadowRoot?.querySelector(selector)?.textContent ?? "";
}

function button(card: TokyuBusCard, selector: string): HTMLButtonElement {
	const element = card.shadowRoot?.querySelector(selector);

	if (!(element instanceof HTMLButtonElement)) {
		throw new TypeError(`Missing button ${selector}.`);
	}

	return element;
}
