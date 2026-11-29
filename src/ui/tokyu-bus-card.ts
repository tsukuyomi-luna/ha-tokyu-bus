import type { EntityState } from "../domain/bus-entity";
import { readBusAttributes, readTimestampMs } from "../domain/bus-entity";
import type { CardConfig } from "../domain/card-config";
import { parseCardConfig } from "../domain/card-config";
import type { StopView } from "../domain/card-view";
import { buildCardView } from "../domain/card-view";
import type { CardElements } from "./template";
import { renderCardTemplate } from "./template";

/** カウントダウンを秒単位で進めるため */
const RENDER_INTERVAL_MS = 1_000;

export type HomeAssistant = {
	states: Record<string, EntityState | undefined>;
	callService: (domain: string, service: string, data: Record<string, unknown>) => Promise<unknown>;
};

type Mounted = {
	config: CardConfig;
	elements: CardElements;
};

export class TokyuBusCard extends HTMLElement {
	readonly #root: ShadowRoot;
	#mounted: Mounted | undefined;
	#hass: HomeAssistant | undefined;
	#timer: ReturnType<typeof setInterval> | undefined;
	#renderedStops = "";

	constructor() {
		super();
		this.#root = this.attachShadow({ mode: "open" });
	}

	setConfig(input: unknown): void {
		const config = parseCardConfig(input);
		const elements = renderCardTemplate(this.#root);

		elements.badge.textContent = config.route;
		elements.route.textContent = config.title;
		this.#bindScript(elements.start, config.start_script);
		this.#bindScript(elements.test, config.test_script);
		this.#bindScript(elements.stop, config.stop_script);

		this.#mounted = { config, elements };
		this.#renderedStops = "";
		this.#render();
	}

	get hass(): HomeAssistant {
		if (this.#hass === undefined) {
			throw new Error("Home Assistant is not connected yet.");
		}

		return this.#hass;
	}

	set hass(hass: HomeAssistant) {
		this.#hass = hass;
		this.#render();
	}

	connectedCallback(): void {
		this.#timer = setInterval(() => {
			this.#render();
		}, RENDER_INTERVAL_MS);
	}

	disconnectedCallback(): void {
		clearInterval(this.#timer);
		this.#timer = undefined;
	}

	getCardSize(): number {
		return 5;
	}

	#bindScript(button: HTMLButtonElement, script: string | undefined): void {
		button.hidden = script === undefined;

		if (script !== undefined) {
			button.addEventListener("click", () => {
				void this.#runScript(script);
			});
		}
	}

	async #runScript(entityId: string): Promise<void> {
		const mounted = this.#mounted;
		const hass = this.#hass;

		if (mounted === undefined || hass === undefined) {
			return;
		}

		mounted.elements.error.textContent = "";

		try {
			await hass.callService("script", "turn_on", { entity_id: entityId });
		} catch {
			// 失敗理由は HA 側のログに残るため、カードでは送信できなかったことだけを伝える
			mounted.elements.error.textContent = "送信できませんでした";
		}
	}

	#render(): void {
		const mounted = this.#mounted;
		const hass = this.#hass;

		if (mounted === undefined || hass === undefined) {
			return;
		}

		const { config, elements } = mounted;
		const view = buildCardView({
			bus: readBusAttributes(hass.states[config.entity]),
			departureMs: readTimestampMs(hass.states[config.schedule_entity]),
			nowMs: Date.now(),
		});

		elements.clock.textContent = view.clock;
		elements.countdown.textContent = view.countdown;
		elements.arrival.textContent = view.arrival;
		elements.congestion.textContent = view.congestion;
		elements.updated.textContent = view.updated;
		elements.start.disabled = !view.startEnabled;
		elements.start.title = view.startHint;
		elements.notice.textContent = view.notice;
		elements.notice.hidden = view.notice === "";
		this.#renderStops(elements.track, view.stops);
	}

	#renderStops(track: HTMLOListElement, stops: StopView[]): void {
		// 毎秒の再描画で同じリストを作り直すと、支援技術が読み上げ位置を失う
		const key = JSON.stringify(stops);

		if (key === this.#renderedStops) {
			return;
		}

		this.#renderedStops = key;
		track.replaceChildren(...stops.map((stop) => createStopItem(stop)));
	}
}

const STOP_CLASSES = {
	next: "next",
	passed: "passed",
	upcoming: "",
} as const satisfies Record<StopView["kind"], string>;

function createStopItem(stop: StopView): HTMLLIElement {
	const item = document.createElement("li");
	const dot = document.createElement("span");
	const label = document.createElement("span");

	item.className = STOP_CLASSES[stop.kind];
	dot.className = "dot";
	dot.setAttribute("aria-hidden", "true");
	label.textContent = stop.label;
	item.append(dot, label);

	return item;
}
