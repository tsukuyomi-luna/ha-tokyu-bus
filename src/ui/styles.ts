import { css } from "lit";

export const CARD_STYLES = css`
	:host {
		display: block;
		height: 100%;
	}
	ha-card {
		display: block;
		box-sizing: border-box;
		height: 100%;
		overflow: hidden;
		container-type: inline-size;
		border: 1px solid var(--divider-color);
		border-radius: 18px;
		background: var(--ha-card-background, var(--card-background-color));
		color: var(--primary-text-color);
	}
	.wrap {
		padding: 22px;
	}
	header {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.badge {
		background: var(--primary-color);
		color: var(--text-primary-color, #fff);
		padding: 6px 10px;
		border-radius: 7px;
		font-weight: 750;
		white-space: nowrap;
		flex-shrink: 0;
	}
	.route {
		font-size: 14px;
		line-height: 1.6;
		overflow-wrap: anywhere;
	}
	.muted {
		color: var(--secondary-text-color);
		font-size: 12px;
	}
	.timeblock {
		display: flex;
		align-items: baseline;
		gap: 12px;
		margin: 22px 0 18px;
		flex-wrap: wrap;
	}
	.clock {
		font-size: 44px;
		letter-spacing: -1px;
		font-weight: 750;
		font-variant-numeric: tabular-nums;
	}
	.count {
		font-size: 17px;
		font-variant-numeric: tabular-nums;
	}
	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		border-top: 1px solid var(--divider-color);
		border-bottom: 1px solid var(--divider-color);
		gap: 16px;
		padding: 16px 0;
	}
	.value {
		margin-top: 5px;
		font-size: 18px;
		overflow-wrap: anywhere;
	}
	.track {
		margin: 18px 0;
		padding: 0;
		list-style: none;
	}
	.track li {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 35px;
		font-size: 14px;
	}
	.dot {
		width: 9px;
		height: 9px;
		border: 2px solid var(--divider-color);
		border-radius: 50%;
		flex-shrink: 0;
	}
	.next .dot {
		background: var(--primary-color);
		border-color: var(--primary-color);
	}
	.next {
		font-weight: 750;
	}
	.passed {
		color: var(--secondary-text-color);
	}
	[hidden] {
		display: none !important;
	}
	/* 画面幅ではなくカードの幅で切り替える。セクション表示では広い画面でもカードが狭くなる */
	@container (max-width: 350px) {
		.wrap {
			padding: 16px;
		}
		.clock {
			font-size: 38px;
		}
		.value {
			font-size: 16px;
		}
	}
	@container (max-width: 260px) {
		.clock {
			font-size: 32px;
		}
		.grid {
			grid-template-columns: 1fr;
			gap: 10px;
		}
	}
	/* data-density は #fitToHeight が設定する。数字が大きいほど、発車予定と到着見込みを残して多くを隠す */
	ha-card:is([data-density="1"], [data-density="2"], [data-density="3"]) .track {
		margin: 12px 0;
	}
	ha-card:is([data-density="1"], [data-density="2"], [data-density="3"]) .track li:not(.next) {
		display: none;
	}
	ha-card:is([data-density="2"], [data-density="3"]) :is(.track, .empty) {
		display: none;
	}
	ha-card:is([data-density="2"], [data-density="3"]) .timeblock {
		margin: 14px 0 12px;
	}
	ha-card:is([data-density="2"], [data-density="3"]) .grid {
		padding: 12px 0;
		margin-bottom: 12px;
	}
	ha-card[data-density="3"] .wrap {
		padding: 12px 16px;
	}
	ha-card[data-density="3"] .badge {
		padding: 3px 8px;
	}
	ha-card:is([data-density="2"], [data-density="3"]) .route {
		min-width: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	ha-card[data-density="3"] :is(.label, .crowd-cell, .updated) {
		display: none;
	}
	ha-card[data-density="3"] .timeblock {
		margin: 6px 0;
	}
	ha-card[data-density="3"] .clock {
		font-size: 32px;
	}
	ha-card[data-density="3"] .grid {
		grid-template-columns: 1fr;
		border: none;
		padding: 0;
		margin: 0;
	}
	ha-card[data-density="3"] .grid > div:not(.crowd-cell) {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 8px;
	}
	ha-card[data-density="3"] .value {
		margin-top: 0;
	}
	@container (max-width: 260px) {
		ha-card[data-density="3"] .clock {
			font-size: 28px;
		}
	}
`;
