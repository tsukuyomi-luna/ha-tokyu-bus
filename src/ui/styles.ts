import { css } from "lit";

export const CARD_STYLES = css`
	:host {
		display: block;
	}
	ha-card {
		display: block;
		overflow: hidden;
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
	footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
	}
	button {
		font: inherit;
		font-size: 13px;
		padding: 10px 12px;
		border-radius: 8px;
		border: 1px solid var(--divider-color);
		color: var(--primary-text-color);
		background: transparent;
		cursor: pointer;
	}
	button:focus-visible {
		outline: 2px solid var(--primary-color);
		outline-offset: 2px;
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	.buttons {
		display: flex;
		gap: 6px;
	}
	.error {
		color: var(--error-color);
		font-size: 13px;
		margin-top: 8px;
	}
	[hidden] {
		display: none !important;
	}
	@media (max-width: 350px) {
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
`;
