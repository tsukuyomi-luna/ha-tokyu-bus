import { describe, expect, it } from "vitest";

import { buildStubConfig } from "./card-config";

describe("buildStubConfig", () => {
	it("統合のセンサーから、同じ区間の到着見込みと発車予定を選ぶ", () => {
		const stub = buildStubConfig(
			{
				"sensor.other": { state: "3", attributes: { unit_of_measurement: "min" } },
				"sensor.inbound_arrival": { state: "4", attributes: { unit_of_measurement: "min" } },
				"sensor.outbound_departure": { state: "", attributes: { device_class: "timestamp" } },
				"sensor.inbound_departure": { state: "", attributes: { device_class: "timestamp" } },
			},
			{
				"sensor.other": { platform: "other", device_id: "x" },
				"sensor.inbound_arrival": { platform: "tokyu_bus", device_id: "inbound" },
				"sensor.outbound_departure": { platform: "tokyu_bus", device_id: "outbound" },
				"sensor.inbound_departure": { platform: "tokyu_bus", device_id: "inbound" },
			},
		);

		expect(stub).toMatchObject({
			entity: "sensor.inbound_arrival",
			schedule_entity: "sensor.inbound_departure",
		});
	});

	it("統合のセンサーがなければエンティティを空にする", () => {
		expect(buildStubConfig({}, {})).toMatchObject({ entity: "", schedule_entity: "" });
	});
});
