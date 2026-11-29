import { html, LitElement, nothing } from "lit";
import type { PropertyDeclarations, TemplateResult } from "lit";

import type { EntityState } from "../domain/bus-entity";
import { readBusAttributes, readTimestampMs } from "../domain/bus-entity";
import type { CardConfig } from "../domain/card-config";
import { parseCardConfig } from "../domain/card-config";
import type { CardView, StopView } from "../domain/card-view";
import { buildCardView } from "../domain/card-view";
import { CARD_STYLES } from "./styles";

/** カウントダウンを秒単位で進めるため */
const RENDER_INTERVAL_MS = 1_000;

const STOP_CLASSES = {
	next: "next",
	passed: "passed",
	upcoming: "",
} as const satisfies Record<StopView["kind"], string>;

export type HomeAssistant = {
	states: Record<string, EntityState | undefined>;
	callService: (domain: string, service: string, data: Record<string, unknown>) => Promise<unknown>;
};

export class TokyuBusCard extends LitElement {
	static override styles = CARD_STYLES;

	static override properties: PropertyDeclarations = {
		hass: { attribute: false },
		config: { state: true },
		sendFailed: { state: true },
	};

	// class field にすると Lit が定義するリアクティブなアクセサを上書きしてしまうため declare で宣言する
	declare hass: HomeAssistant | undefined;
	declare protected config: CardConfig | undefined;
	declare protected sendFailed: boolean;

	#timer: ReturnType<typeof setInterval> | undefined;

	constructor() {
		super();
		this.sendFailed = false;
	}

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

	getCardSize(): number {
		return 5;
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
							<div class="muted">発車予定 · 時刻表</div>
							<span class="clock">${view.clock}</span>
						</div>
						<span class="count">${view.countdown}</span>
					</div>
					<div class="grid">
						<div>
							<div class="muted">実車の到着見込み</div>
							<div class="value arrival">${view.arrival}</div>
						</div>
						<div>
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
					<footer>
						<span class="updated muted">${view.updated}</span>
						${this.#renderButtons(config, view)}
					</footer>
					<div class="error" role="status">${this.sendFailed ? "送信できませんでした" : ""}</div>
				</div>
			</ha-card>
		`;
	}

	#renderButtons(config: CardConfig, view: CardView): TemplateResult {
		return html`
			<div class="buttons">
				<button
					class="start"
					aria-label="スマホのライブアクティビティを開始"
					?hidden=${config.start_script === undefined}
					?disabled=${!view.startEnabled}
					title=${view.startHint}
					@click=${() => this.#runScript(config.start_script)}
				>
					スマホに表示
				</button>
				<button
					class="test"
					aria-label="2分間のライブアクティビティ表示テスト"
					?hidden=${config.test_script === undefined}
					@click=${() => this.#runScript(config.test_script)}
				>
					表示テスト
				</button>
				<button
					class="stop"
					aria-label="ライブアクティビティを終了"
					?hidden=${config.stop_script === undefined}
					@click=${() => this.#runScript(config.stop_script)}
				>
					終了
				</button>
			</div>
		`;
	}

	async #runScript(entityId: string | undefined): Promise<void> {
		const { hass } = this;

		if (entityId === undefined || hass === undefined) {
			return;
		}

		this.sendFailed = false;

		try {
			await hass.callService("script", "turn_on", { entity_id: entityId });
		} catch {
			// 失敗理由は HA 側のログに残るため、カードでは送信できなかったことだけを伝える
			this.sendFailed = true;
		}
	}
}
