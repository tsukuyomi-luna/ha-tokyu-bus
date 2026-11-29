import { html, LitElement, nothing } from "lit";
import type { PropertyDeclarations, TemplateResult } from "lit";

import type { EntityState } from "../domain/bus-entity";
import { readBusAttributes, readTimestampMs } from "../domain/bus-entity";
import type { CardConfig, RegistryEntry, StubConfig } from "../domain/card-config";
import { buildStubConfig, parseCardConfig } from "../domain/card-config";
import type { StopView } from "../domain/card-view";
import { buildCardView } from "../domain/card-view";
import { CARD_FORM } from "./card-form";
import { CARD_STYLES } from "./styles";

/** カウントダウンを秒単位で進めるため */
const RENDER_INTERVAL_MS = 1_000;

/** 行数を固定した枠に収まらないとき、優先度の低い情報から隠していく段階の数（styles.ts の data-density） */
const DENSITY_LEVELS = 3;

const STOP_CLASSES = {
	next: "next",
	passed: "passed",
	upcoming: "",
} as const satisfies Record<StopView["kind"], string>;

type GridOptions = {
	columns: number;
	rows: number | "auto";
	min_columns: number;
	min_rows: number;
};

export type HomeAssistant = {
	states: Record<string, EntityState | undefined>;
	entities: Record<string, RegistryEntry | undefined>;
};

export class TokyuBusCard extends LitElement {
	static override styles = CARD_STYLES;

	static getConfigForm(): typeof CARD_FORM {
		return CARD_FORM;
	}

	static getStubConfig(hass: HomeAssistant): StubConfig {
		return buildStubConfig(hass.states, hass.entities);
	}

	static override properties: PropertyDeclarations = {
		hass: { attribute: false },
		layout: { attribute: false },
		config: { state: true },
	};

	// class field にすると Lit が定義するリアクティブなアクセサを上書きしてしまうため declare で宣言する
	declare hass: HomeAssistant | undefined;
	/** HA が配置先に応じて設定する。セクション表示なら "grid" */
	declare layout: string | undefined;
	declare protected config: CardConfig | undefined;

	#timer: ReturnType<typeof setInterval> | undefined;

	setConfig(input: unknown): void {
		this.config = parseCardConfig(input);
	}

	override connectedCallback(): void {
		super.connectedCallback();
		this.#timer = setInterval(() => {
			this.requestUpdate();
		}, RENDER_INTERVAL_MS);
	}

	override disconnectedCallback(): void {
		super.disconnectedCallback();
		clearInterval(this.#timer);
		this.#timer = undefined;
	}

	/** 段組み表示で使われる。1 は約 50px で、すべて表示したときの高さに合わせている */
	getCardSize(): number {
		return 9;
	}

	/** セクション表示での既定と下限。これより狭いと時計の文字が枠からはみ出す */
	getGridOptions(): GridOptions {
		return { columns: 12, rows: "auto", min_columns: 6, min_rows: 3 };
	}

	protected override updated(): void {
		this.#fitToHeight();
	}

	/**
	 * 行数を固定したときは、収まるまで表示を段階的に減らす。
	 * 枠の大きさが変わっても毎秒の再描画でここを通るため、ResizeObserver は使わない
	 */
	#fitToHeight(): void {
		const card = this.renderRoot.querySelector("ha-card");
		const wrap = this.renderRoot.querySelector(".wrap");

		if (!(card instanceof HTMLElement) || !(wrap instanceof HTMLElement)) {
			return;
		}

		if (!(this.layout === "grid" && typeof this.config?.grid_options?.rows === "number")) {
			delete card.dataset["density"];
			return;
		}

		// 測るたびに同期でレイアウトが走るが、描画前に終わるため途中の段階は画面に出ない
		for (let level = 0; level <= DENSITY_LEVELS; level++) {
			card.dataset["density"] = String(level);

			if (wrap.offsetHeight <= card.clientHeight) {
				return;
			}
		}
	}

	protected override render(): TemplateResult | typeof nothing {
		const { config, hass } = this;

		if (config === undefined || hass === undefined) {
			return nothing;
		}

		const view = buildCardView({
			bus: readBusAttributes(hass.states[config.entity]),
			departureMs: readTimestampMs(hass.states[config.schedule_entity]),
			nowMs: Date.now(),
		});

		return html`
			<ha-card>
				<div class="wrap">
					<header>
						<span class="badge">${config.route}</span>
						<div class="route">${config.title}</div>
					</header>
					<div class="timeblock">
						<div>
							<div class="muted label">発車予定 · 時刻表</div>
							<span class="clock">${view.clock}</span>
						</div>
						<span class="count">${view.countdown}</span>
					</div>
					<div class="grid">
						<div>
							<div class="muted">実車の到着見込み</div>
							<div class="value arrival">${view.arrival}</div>
						</div>
						<div class="crowd-cell">
							<div class="muted">混雑</div>
							<div class="value crowd">${view.congestion}</div>
						</div>
					</div>
					<ol class="track" aria-label="バスの通過状況">
						${view.stops.map(
							(stop) => html`
								<li class=${STOP_CLASSES[stop.kind]}>
									<span class="dot" aria-hidden="true"></span>
									<span>${stop.label}</span>
								</li>
							`,
						)}
					</ol>
					<p class="empty muted" ?hidden=${view.notice === ""}>${view.notice}</p>
					<footer class="updated muted">${view.updated}</footer>
				</div>
			</ha-card>
		`;
	}
}
