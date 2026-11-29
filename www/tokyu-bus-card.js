const DEFAULT_CONFIG = {
	lang: void 0,
	message: void 0,
	abortEarly: void 0,
	abortPipeEarly: void 0
};
/**
* Returns the global configuration.
*
* @param config The config to merge.
*
* @returns The configuration.
*/
/* @__NO_SIDE_EFFECTS__ */
function getGlobalConfig(config$1) {
	if (!config$1 && true) return DEFAULT_CONFIG;
	return {
		lang: config$1?.lang ?? void 0,
		message: config$1?.message,
		abortEarly: config$1?.abortEarly ?? void 0,
		abortPipeEarly: config$1?.abortPipeEarly ?? void 0
	};
}
/**
* Stringifies an unknown input to a literal or type string.
*
* @param input The unknown input.
*
* @returns A literal or type string.
*
* @internal
*/
/* @__NO_SIDE_EFFECTS__ */
function _stringify(input) {
	const type = typeof input;
	if (type === "string") return `"${input}"`;
	if (type === "number" || type === "bigint" || type === "boolean") return `${input}`;
	if (type === "object" || type === "function") return (input && Object.getPrototypeOf(input)?.constructor?.name) ?? "null";
	return type;
}
/**
* Adds an issue to the dataset.
*
* @param context The issue context.
* @param label The issue label.
* @param dataset The input dataset.
* @param config The configuration.
* @param other The optional props.
*
* @internal
*/
function _addIssue(context, label, dataset, config$1, other) {
	const input = other && "input" in other ? other.input : dataset.value;
	const expected = other?.expected ?? context.expects ?? null;
	const received = other?.received ?? /* @__PURE__ */ _stringify(input);
	const issue = {
		kind: context.kind,
		type: context.type,
		input,
		expected,
		received,
		message: `Invalid ${label}: ${expected ? `Expected ${expected} but r` : "R"}eceived ${received}`,
		requirement: context.requirement,
		path: other?.path,
		issues: other?.issues,
		lang: config$1.lang,
		abortEarly: config$1.abortEarly,
		abortPipeEarly: config$1.abortPipeEarly
	};
	const isSchema = context.kind === "schema";
	const message$1 = other?.message ?? context.message ?? (context.reference, issue.lang, void 0) ?? (isSchema ? (issue.lang, void 0) : null) ?? config$1.message ?? (issue.lang, void 0);
	if (message$1 !== void 0) issue.message = typeof message$1 === "function" ? message$1(issue) : message$1;
	if (isSchema) dataset.typed = false;
	if (dataset.issues) dataset.issues.push(issue);
	else dataset.issues = [issue];
}
/**
* Joins multiple `expects` values with the given separator.
*
* @param values The `expects` values.
* @param separator The separator.
*
* @returns The joined `expects` property.
*
* @internal
*/
/* @__NO_SIDE_EFFECTS__ */
function _joinExpects(values$1, separator) {
	const list = [...new Set(values$1)];
	if (list.length > 1) return `(${list.join(` ${separator} `)})`;
	return list[0] ?? "never";
}
/**
* Eagerly creates and attaches the Standard Schema properties of a schema.
*
* Hint: The contextual `this` type includes the standard properties that are
* attached before the schema is returned.
*
* @param schema The schema to attach standard properties to.
*
* @returns The schema with standard properties attached.
*
* @internal
*/
function _standardSchema(schema) {
	schema["~standard"] = {
		version: 1,
		vendor: "valibot",
		validate: (value$1) => schema["~run"]({ value: value$1 }, /* @__PURE__ */ getGlobalConfig())
	};
	return schema;
}
/* @__NO_SIDE_EFFECTS__ */
function getDotPath(issue) {
	if (issue.path) {
		let key = "";
		for (const item of issue.path) if (typeof item.key === "string" || typeof item.key === "number") if (key) key += `.${item.key}`;
		else key += item.key;
		else return null;
		return key;
	}
	return null;
}
/**
* [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) timestamp regex. Allows a
* space as a date/time separator and an optional space before the UTC offset.
*/
const ISO_TIMESTAMP_REGEX = /^\d{4}-(?:0[1-9]|1[0-2])-(?:[12]\d|0[1-9]|3[01])[T ](?:0\d|1\d|2[0-3])(?::[0-5]\d){2}(?:\.\d{1,9})?(?:Z| ?[+-](?:0\d|1\d|2[0-3])(?::?[0-5]\d)?)$/u;
/* @__NO_SIDE_EFFECTS__ */
function isoTimestamp(message$1) {
	return {
		kind: "validation",
		type: "iso_timestamp",
		reference: isoTimestamp,
		async: false,
		expects: null,
		requirement: ISO_TIMESTAMP_REGEX,
		message: message$1,
		"~run"(dataset, config$1) {
			if (dataset.typed && !this.requirement.test(dataset.value)) _addIssue(this, "timestamp", dataset, config$1);
			return dataset;
		}
	};
}
/**
* Returns the fallback value of the schema.
*
* @param schema The schema to get it from.
* @param dataset The output dataset if available.
* @param config The config if available.
*
* @returns The fallback value.
*/
/* @__NO_SIDE_EFFECTS__ */
function getFallback(schema, dataset, config$1) {
	return typeof schema.fallback === "function" ? schema.fallback(dataset, config$1) : schema.fallback;
}
/**
* Returns the default value of the schema.
*
* @param schema The schema to get it from.
* @param dataset The input dataset if available.
* @param config The config if available.
*
* @returns The default value.
*/
/* @__NO_SIDE_EFFECTS__ */
function getDefault(schema, dataset, config$1) {
	return typeof schema.default === "function" ? schema.default(dataset, config$1) : schema.default;
}
/* @__NO_SIDE_EFFECTS__ */
function array(item, message$1) {
	return _standardSchema({
		kind: "schema",
		type: "array",
		reference: array,
		expects: "Array",
		async: false,
		item,
		message: message$1,
		"~run"(dataset, config$1) {
			const input = dataset.value;
			if (Array.isArray(input)) {
				dataset.typed = true;
				dataset.value = [];
				for (let key = 0; key < input.length; key++) {
					const value$1 = input[key];
					const itemDataset = this.item["~run"]({ value: value$1 }, config$1);
					if (itemDataset.issues) {
						const pathItem = {
							type: "array",
							origin: "value",
							input,
							key,
							value: value$1
						};
						for (const issue of itemDataset.issues) {
							if (issue.path) issue.path.unshift(pathItem);
							else issue.path = [pathItem];
							dataset.issues?.push(issue);
						}
						if (!dataset.issues) dataset.issues = itemDataset.issues;
						if (config$1.abortEarly) {
							dataset.typed = false;
							break;
						}
					}
					if (!itemDataset.typed) dataset.typed = false;
					dataset.value.push(itemDataset.value);
				}
			} else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function nullable(wrapped, default_) {
	return _standardSchema({
		kind: "schema",
		type: "nullable",
		reference: nullable,
		expects: `(${wrapped.expects} | null)`,
		async: false,
		wrapped,
		default: default_,
		"~run"(dataset, config$1) {
			if (dataset.value === null) {
				if (this.default !== void 0) dataset.value = /* @__PURE__ */ getDefault(this, dataset, config$1);
				if (dataset.value === null) {
					dataset.typed = true;
					return dataset;
				}
			}
			return this.wrapped["~run"](dataset, config$1);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function number(message$1) {
	return _standardSchema({
		kind: "schema",
		type: "number",
		reference: number,
		expects: "number",
		async: false,
		message: message$1,
		"~run"(dataset, config$1) {
			if (typeof dataset.value === "number" && !isNaN(dataset.value)) dataset.typed = true;
			else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function object(entries$1, message$1) {
	return _standardSchema({
		kind: "schema",
		type: "object",
		reference: object,
		expects: "Object",
		async: false,
		entries: entries$1,
		message: message$1,
		"~run"(dataset, config$1) {
			const input = dataset.value;
			if (input && typeof input === "object") {
				dataset.typed = true;
				dataset.value = {};
				for (const key in this.entries) {
					const valueSchema = this.entries[key];
					if (key in input || (valueSchema.type === "exact_optional" || valueSchema.type === "optional" || valueSchema.type === "nullish") && valueSchema.default !== void 0) {
						const value$1 = key in input ? input[key] : /* @__PURE__ */ getDefault(valueSchema);
						const valueDataset = valueSchema["~run"]({ value: value$1 }, config$1);
						if (valueDataset.issues) {
							const pathItem = {
								type: "object",
								origin: "value",
								input,
								key,
								value: value$1
							};
							for (const issue of valueDataset.issues) {
								if (issue.path) issue.path.unshift(pathItem);
								else issue.path = [pathItem];
								dataset.issues?.push(issue);
							}
							if (!dataset.issues) dataset.issues = valueDataset.issues;
							if (config$1.abortEarly) {
								dataset.typed = false;
								break;
							}
						}
						if (!valueDataset.typed) dataset.typed = false;
						dataset.value[key] = valueDataset.value;
					} else if (valueSchema.fallback !== void 0) dataset.value[key] = /* @__PURE__ */ getFallback(valueSchema);
					else if (valueSchema.type !== "exact_optional" && valueSchema.type !== "optional" && valueSchema.type !== "nullish") {
						_addIssue(this, "key", dataset, config$1, {
							input: void 0,
							expected: `"${key}"`,
							path: [{
								type: "object",
								origin: "key",
								input,
								key,
								value: input[key]
							}]
						});
						if (config$1.abortEarly) break;
					}
				}
			} else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function optional(wrapped, default_) {
	return _standardSchema({
		kind: "schema",
		type: "optional",
		reference: optional,
		expects: `(${wrapped.expects} | undefined)`,
		async: false,
		wrapped,
		default: default_,
		"~run"(dataset, config$1) {
			if (dataset.value === void 0) {
				if (this.default !== void 0) dataset.value = /* @__PURE__ */ getDefault(this, dataset, config$1);
				if (dataset.value === void 0) {
					dataset.typed = true;
					return dataset;
				}
			}
			return this.wrapped["~run"](dataset, config$1);
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function picklist(options, message$1) {
	return _standardSchema({
		kind: "schema",
		type: "picklist",
		reference: picklist,
		expects: /* @__PURE__ */ _joinExpects(options.map(_stringify), "|"),
		async: false,
		options,
		message: message$1,
		"~run"(dataset, config$1) {
			if (this.options.includes(dataset.value)) dataset.typed = true;
			else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function string(message$1) {
	return _standardSchema({
		kind: "schema",
		type: "string",
		reference: string,
		expects: "string",
		async: false,
		message: message$1,
		"~run"(dataset, config$1) {
			if (typeof dataset.value === "string") dataset.typed = true;
			else _addIssue(this, "type", dataset, config$1);
			return dataset;
		}
	});
}
/* @__NO_SIDE_EFFECTS__ */
function pipe(...pipe$1) {
	return _standardSchema({
		...pipe$1[0],
		pipe: pipe$1,
		"~run"(dataset, config$1) {
			for (const item of pipe$1) if (item.kind !== "metadata") {
				if (dataset.issues && (item.kind === "schema" || item.kind === "transformation")) {
					dataset.typed = false;
					break;
				}
				if (!dataset.issues || !config$1.abortEarly && !config$1.abortPipeEarly) dataset = item["~run"](dataset, config$1);
			}
			return dataset;
		}
	});
}
/**
* Parses an unknown input based on a schema.
*
* @param schema The schema to be used.
* @param input The input to be parsed.
* @param config The parse configuration.
*
* @returns The parse result.
*/
/* @__NO_SIDE_EFFECTS__ */
function safeParse(schema, input, config$1) {
	const dataset = schema["~run"]({ value: input }, /* @__PURE__ */ getGlobalConfig(config$1));
	return {
		typed: dataset.typed,
		success: !dataset.issues,
		output: dataset.value,
		issues: dataset.issues
	};
}
/**
* Summarize the error messages of issues in a pretty-printable multi-line string.
*
* @param issues The list of issues.
*
* @returns A summary of the issues.
*
* @beta
*/
/* @__NO_SIDE_EFFECTS__ */
function summarize(issues) {
	let summary = "";
	for (const issue of issues) {
		if (summary) summary += "\n";
		summary += `× ${issue.message}`;
		const dotPath = /* @__PURE__ */ getDotPath(issue);
		if (dotPath) summary += `\n  → at ${dotPath}`;
	}
	return summary;
}
const BusAttributesSchema = /* @__PURE__ */ object({
	retrieved_at: /* @__PURE__ */ pipe(/* @__PURE__ */ string(), /* @__PURE__ */ isoTimestamp()),
	poll_seconds: /* @__PURE__ */ number(),
	buses: /* @__PURE__ */ array(/* @__PURE__ */ object({
		time_left: /* @__PURE__ */ number(),
		congestion_level: /* @__PURE__ */ picklist([
			"LOW",
			"NORMAL",
			"HIGH",
			"UNCLEAR",
			"UNKNOWN"
		])
	})),
	stops: /* @__PURE__ */ nullable(/* @__PURE__ */ array(/* @__PURE__ */ object({
		status: /* @__PURE__ */ string(),
		stop: /* @__PURE__ */ object({ name: /* @__PURE__ */ string() })
	})))
});
const TimestampSchema = /* @__PURE__ */ pipe(/* @__PURE__ */ string(), /* @__PURE__ */ isoTimestamp());
function readBusAttributes(entity) {
	if (entity === void 0 || entity.state === "unavailable") return;
	const result = /* @__PURE__ */ safeParse(BusAttributesSchema, entity.attributes);
	return result.success ? result.output : void 0;
}
function readTimestampMs(entity) {
	const result = /* @__PURE__ */ safeParse(TimestampSchema, entity?.state);
	return result.success ? Date.parse(result.output) : void 0;
}
// src/domain/card-config.ts
const CardConfigSchema = /* @__PURE__ */ object({
	entity: /* @__PURE__ */ string(),
	schedule_entity: /* @__PURE__ */ string(),
	title: /* @__PURE__ */ string(),
	route: /* @__PURE__ */ string(),
	start_script: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
	stop_script: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
	test_script: /* @__PURE__ */ optional(/* @__PURE__ */ string())
});
var CardConfigError = class extends Error {
	constructor(message, options) {
		super(message, options);
		this.name = "CardConfigError";
	}
};
function parseCardConfig(input) {
	const result = /* @__PURE__ */ safeParse(CardConfigSchema, input);
	if (!result.success) throw new CardConfigError(`Invalid card configuration: ${/* @__PURE__ */ summarize(result.issues)}.`);
	return result.output;
}
// src/domain/card-view.ts
const TIME_ZONE = "Asia/Tokyo";
/** 更新間隔が短くても、1回の取得失敗だけで古いと判定しないための下限 */
const STALE_MIN_SECONDS = 120;
/** 2回続けて取得に失敗するまでは最新として扱う */
const STALE_POLL_MULTIPLIER = 3;
/** スマホのライブアクティビティは iOS の制約で長時間表示できないため、発車2時間前から開始を許可する */
const START_WINDOW_SECONDS = 7200;
const CONGESTION_LABELS = {
	LOW: "空いている",
	NORMAL: "普通",
	HIGH: "混雑",
	UNCLEAR: "不明",
	UNKNOWN: "不明"
};
const CLOCK_FORMAT = new Intl.DateTimeFormat("ja-JP", {
	timeZone: TIME_ZONE,
	hour: "2-digit",
	minute: "2-digit"
});
const DATE_FORMAT = new Intl.DateTimeFormat("ja-JP", {
	timeZone: TIME_ZONE,
	dateStyle: "short"
});
const STOP_SUFFIXES = {
	next: " · 次",
	passed: " · 通過",
	upcoming: ""
};
function buildCardView({ bus, departureMs, nowMs }) {
	const fresh = bus !== void 0 && isFresh(bus, nowMs) ? bus : void 0;
	const departure = fresh === void 0 ? void 0 : departureMs;
	const remainingSeconds = departure === void 0 ? void 0 : Math.ceil((departure - nowMs) / 1e3);
	const nextBus = fresh?.buses[0];
	const stops = fresh === void 0 ? [] : visibleStops(fresh.stops ?? []);
	return {
		clock: departure === void 0 ? "—" : CLOCK_FORMAT.format(departure),
		countdown: departure === void 0 || remainingSeconds === void 0 ? "" : formatCountdown(remainingSeconds, isSameDay(departure, nowMs)),
		arrival: nextBus === void 0 ? "情報なし" : `約${nextBus.time_left}分`,
		congestion: nextBus === void 0 ? "—" : CONGESTION_LABELS[nextBus.congestion_level],
		updated: fresh === void 0 ? "更新できていません" : `${Math.max(0, Math.floor(ageSeconds(fresh, nowMs)))}秒前に取得`,
		stops,
		notice: buildNotice(fresh, stops),
		startEnabled: remainingSeconds !== void 0 && remainingSeconds > 0 && remainingSeconds <= START_WINDOW_SECONDS,
		startHint: remainingSeconds !== void 0 && remainingSeconds > START_WINDOW_SECONDS ? "発車予定の2時間前から表示できます" : ""
	};
}
function ageSeconds(bus, nowMs) {
	return (nowMs - Date.parse(bus.retrieved_at)) / 1e3;
}
function isFresh(bus, nowMs) {
	const limit = Math.max(STALE_MIN_SECONDS, bus.poll_seconds * STALE_POLL_MULTIPLIER);
	return ageSeconds(bus, nowMs) <= limit;
}
function isSameDay(aMs, bMs) {
	return DATE_FORMAT.format(aMs) === DATE_FORMAT.format(bMs);
}
function formatCountdown(remainingSeconds, sameDay) {
	if (remainingSeconds < 0) return "予定時刻を過ぎました";
	if (!sameDay) return "翌日以降";
	if (remainingSeconds >= 3600) return `あと${Math.floor(remainingSeconds / 3600)}時間${Math.floor(remainingSeconds % 3600 / 60)}分`;
	return `あと${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, "0")}`;
}
function visibleStops(stops) {
	const nextIndex = stops.findIndex((stop) => stop.status === "NEXT");
	if (nextIndex === -1) return [];
	return stops.slice(Math.max(0, nextIndex - 1), nextIndex + 3).map((stop) => {
		const kind = stopKind(stop.status);
		return {
			kind,
			label: `${stop.stop.name}${STOP_SUFFIXES[kind]}`
		};
	});
}
function stopKind(status) {
	switch (status) {
		case "NEXT": return "next";
		case "PASSED": return "passed";
		default: return "upcoming";
	}
}
function buildNotice(bus, stops) {
	if (bus === void 0) return "接近情報を取得できません";
	if (bus.buses.length === 0) return "接近情報なし";
	return stops.length === 0 ? "停留所位置は未取得" : "";
}
// src/ui/template.ts
const CARD_HTML = `
<style>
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
</style>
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
function renderCardTemplate(root) {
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
		error: query(root, ".error", HTMLElement)
	};
}
function query(root, selector, type) {
	const element = root.querySelector(selector);
	if (!(element instanceof type)) throw new TypeError(`Card template is missing ${selector}.`);
	return element;
}
// src/ui/tokyu-bus-card.ts
/** カウントダウンを秒単位で進めるため */
const RENDER_INTERVAL_MS = 1e3;
var TokyuBusCard = class extends HTMLElement {
	#root;
	#mounted;
	#hass;
	#timer;
	#renderedStops = "";
	constructor() {
		super();
		this.#root = this.attachShadow({ mode: "open" });
	}
	setConfig(input) {
		const config = parseCardConfig(input);
		const elements = renderCardTemplate(this.#root);
		elements.badge.textContent = config.route;
		elements.route.textContent = config.title;
		this.#bindScript(elements.start, config.start_script);
		this.#bindScript(elements.test, config.test_script);
		this.#bindScript(elements.stop, config.stop_script);
		this.#mounted = {
			config,
			elements
		};
		this.#renderedStops = "";
		this.#render();
	}
	get hass() {
		if (this.#hass === void 0) throw new Error("Home Assistant is not connected yet.");
		return this.#hass;
	}
	set hass(hass) {
		this.#hass = hass;
		this.#render();
	}
	connectedCallback() {
		this.#timer = setInterval(() => {
			this.#render();
		}, RENDER_INTERVAL_MS);
	}
	disconnectedCallback() {
		clearInterval(this.#timer);
		this.#timer = void 0;
	}
	getCardSize() {
		return 5;
	}
	#bindScript(button, script) {
		button.hidden = script === void 0;
		if (script !== void 0) button.addEventListener("click", () => {
			this.#runScript(script);
		});
	}
	async #runScript(entityId) {
		const mounted = this.#mounted;
		const hass = this.#hass;
		if (mounted === void 0 || hass === void 0) return;
		mounted.elements.error.textContent = "";
		try {
			await hass.callService("script", "turn_on", { entity_id: entityId });
		} catch {
			mounted.elements.error.textContent = "送信できませんでした";
		}
	}
	#render() {
		const mounted = this.#mounted;
		const hass = this.#hass;
		if (mounted === void 0 || hass === void 0) return;
		const { config, elements } = mounted;
		const view = buildCardView({
			bus: readBusAttributes(hass.states[config.entity]),
			departureMs: readTimestampMs(hass.states[config.schedule_entity]),
			nowMs: Date.now()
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
	#renderStops(track, stops) {
		const key = JSON.stringify(stops);
		if (key === this.#renderedStops) return;
		this.#renderedStops = key;
		track.replaceChildren(...stops.map((stop) => createStopItem(stop)));
	}
};
const STOP_CLASSES = {
	next: "next",
	passed: "passed",
	upcoming: ""
};
function createStopItem(stop) {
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
// src/entrypoints/tokyu-bus-card.ts
customElements.define("tokyu-bus-card", TokyuBusCard);
window.customCards ??= [];
window.customCards.push({
	type: "tokyu-bus-card",
	name: "Tokyu Bus",
	description: "発車予定と接近情報"
});
