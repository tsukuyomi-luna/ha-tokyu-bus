import { TokyuBusCard } from "../ui/tokyu-bus-card";

type CustomCardEntry = {
	type: string;
	name: string;
	description: string;
	preview: boolean;
	documentationURL: string;
};

declare global {
	interface Window {
		customCards?: CustomCardEntry[];
	}
}

customElements.define("tokyu-bus-card", TokyuBusCard);

// HA のカード選択画面は、各カードが共有の配列へ自分を登録する仕組みになっている
window.customCards ??= [];
window.customCards.push({
	type: "tokyu-bus-card",
	name: "Tokyu Bus",
	description: "発車予定と接近情報",
	preview: true,
	documentationURL: "https://github.com/tsukuyomi-luna/ha-tokyu-bus#専用カード",
});
