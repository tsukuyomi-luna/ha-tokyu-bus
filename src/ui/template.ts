import { CARD_STYLES } from "./styles";

const CARD_HTML = `
<style>${CARD_STYLES}</style>
<ha-card>
	<div class="wrap">
		<header>
			<span class="badge"></span>
			<div class="route"></div>
		</header>
		<div class="timeblock">
			<div>
				<div class="muted">発車予定 · 時刻表</div>
				<span class="clock">—</span>
			</div>
			<span class="count"></span>
		</div>
		<div class="grid">
			<div>
				<div class="muted">実車の到着見込み</div>
				<div class="value arrival">—</div>
			</div>
			<div>
				<div class="muted">混雑</div>
				<div class="value crowd">—</div>
			</div>
		</div>
		<ol class="track" aria-label="バスの通過状況"></ol>
		<p class="empty muted"></p>
		<footer>
			<span class="updated muted"></span>
			<div class="buttons">
				<button class="start" aria-label="スマホのライブアクティビティを開始">スマホに表示</button>
				<button class="test" aria-label="2分間のライブアクティビティ表示テスト">表示テスト</button>
				<button class="stop" aria-label="ライブアクティビティを終了">終了</button>
			</div>
		</footer>
		<div class="error" role="status"></div>
	</div>
</ha-card>
`;

export type CardElements = {
	badge: HTMLElement;
	route: HTMLElement;
	clock: HTMLElement;
	countdown: HTMLElement;
	arrival: HTMLElement;
	congestion: HTMLElement;
	track: HTMLOListElement;
	notice: HTMLElement;
	updated: HTMLElement;
	start: HTMLButtonElement;
	test: HTMLButtonElement;
	stop: HTMLButtonElement;
	error: HTMLElement;
};

export function renderCardTemplate(root: ShadowRoot): CardElements {
	root.innerHTML = CARD_HTML;

	return {
		badge: query(root, ".badge", HTMLElement),
		route: query(root, ".route", HTMLElement),
		clock: query(root, ".clock", HTMLElement),
		countdown: query(root, ".count", HTMLElement),
		arrival: query(root, ".arrival", HTMLElement),
		congestion: query(root, ".crowd", HTMLElement),
		track: query(root, ".track", HTMLOListElement),
		notice: query(root, ".empty", HTMLElement),
		updated: query(root, ".updated", HTMLElement),
		start: query(root, ".start", HTMLButtonElement),
		test: query(root, ".test", HTMLButtonElement),
		stop: query(root, ".stop", HTMLButtonElement),
		error: query(root, ".error", HTMLElement),
	};
}

function query<T extends Element>(
	root: ShadowRoot,
	selector: string,
	type: abstract new () => T,
): T {
	const element = root.querySelector(selector);

	if (!(element instanceof type)) {
		throw new TypeError(`Card template is missing ${selector}.`);
	}

	return element;
}
