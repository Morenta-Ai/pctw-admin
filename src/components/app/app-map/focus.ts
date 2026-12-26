import type { LatLng } from "@/core/geo";

import type { MapMarker } from "./types";

const sriLanka = { north: 9.95, south: 5.85, east: 82.0, west: 79.4 };

const inSriLanka = ({ latitude, longitude }: LatLng) =>
  latitude <= sriLanka.north &&
  latitude >= sriLanka.south &&
  longitude <= sriLanka.east &&
  longitude >= sriLanka.west;

/**
 * The markers the first view should fit: people and pickups, not hubs,
 * which sit at the edges of the city and would shrink everything else.
 * Someone testing the app from abroad would do the same, only worse, so
 * anything outside Sri Lanka stays on the map but doesn't set the view.
 */
export function focusOf(markers: MapMarker[]): MapMarker[] {
  const local = markers.filter(inSriLanka);
  const focus = local.filter((marker) => marker.kind !== "hub");
  return focus.length > 0 ? focus : local;
}
