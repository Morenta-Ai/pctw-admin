import { describe, expect, it } from "vitest";

import { focusOf } from "@/components/app/app-map/focus";
import type { MapMarker } from "@/components/app/app-map/types";

const marker = (
  id: string,
  kind: MapMarker["kind"],
  latitude: number,
  longitude: number,
): MapMarker => ({ id, kind, latitude, longitude, label: id });

const pickup = marker("pickup", "pending", 6.87, 79.86);
const hub = marker("hub", "hub", 6.99, 79.89);
const abroad = marker("abroad", "collector", 37.42, -122.08);

describe("focusOf", () => {
  it("leaves out hubs while there are people or pickups", () => {
    expect(focusOf([pickup, hub])).toEqual([pickup]);
    expect(focusOf([hub])).toEqual([hub]);
  });

  it("isn't pulled away by a collector outside Sri Lanka", () => {
    expect(focusOf([pickup, abroad])).toEqual([pickup]);
    expect(focusOf([hub, abroad])).toEqual([hub]);
    expect(focusOf([abroad])).toEqual([]);
  });
});
