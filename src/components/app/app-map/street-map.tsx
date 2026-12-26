"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import {
  Layer,
  Map,
  Marker,
  Source,
  type MapRef,
} from "@vis.gl/react-maplibre";
import { useEffect, useMemo, useRef } from "react";

import { boundsOf } from "@/core/geo";

import { colomboBounds } from "./colombo";
import { focusOf } from "./focus";
import { MapControls } from "./map-controls";
import { MapMarkerView } from "./map-marker-view";
import type { MapLine, MapMarker } from "./types";

/** Free OpenStreetMap streets: no key, no account, commercial use allowed. */
const STYLE_URL = "https://tiles.openfreemap.org/styles/bright";
/** Keeps the first view clear of the zoom buttons and the legend. */
const PADDING = { top: 40, right: 64, bottom: 88, left: 40 };
/** Close enough to read street names, without filling the view with one house. */
const MAX_FIT_ZOOM = 15;

/**
 * MapLibre calls every marker a "Map marker" button. Ours hold a real,
 * named button, so its wrapper shouldn't be announced as well. Runs before
 * the marker is added, and MapLibre keeps attributes that are already set.
 */
function hideWrapper(marker: { getElement: () => HTMLElement } | null) {
  const element = marker?.getElement();
  element?.setAttribute("role", "none");
  element?.setAttribute("aria-label", "");
}

/**
 * A real street map that needs no key. `onUnavailable` runs when it can't
 * start (no WebGL, or the map service is down), so AppMap can draw its own.
 */
export default function StreetMap({
  markers,
  lines = [],
  selectedId,
  onSelect,
  onUnavailable,
}: {
  markers: MapMarker[];
  lines?: MapLine[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onUnavailable: () => void;
}) {
  const map = useRef<MapRef>(null);
  const styleLoaded = useRef(false);

  const { north, south, east, west } =
    boundsOf(focusOf(markers), 0.05) ?? colomboBounds;
  const bounds: [number, number, number, number] = [west, south, east, north];

  // Follows the selection, so picking from the list brings it into view.
  const selected = markers.find((m) => m.id === selectedId);
  const latitude = selected?.latitude;
  const longitude = selected?.longitude;
  useEffect(() => {
    if (latitude === undefined || longitude === undefined) return;
    map.current?.easeTo({ center: [longitude, latitude] });
  }, [latitude, longitude]);

  const trips = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: lines.map(({ id, from, to }) => ({
        type: "Feature" as const,
        properties: { id },
        geometry: {
          type: "LineString" as const,
          coordinates: [
            [from.longitude, from.latitude],
            [to.longitude, to.latitude],
          ],
        },
      })),
    }),
    [lines],
  );

  return (
    <div
      className="relative h-full min-h-80 w-full overflow-hidden bg-background"
      role="application"
      aria-label="Map of collectors and pickups"
    >
      <Map
        ref={map}
        mapStyle={STYLE_URL}
        initialViewState={{
          bounds,
          fitBoundsOptions: { padding: PADDING, maxZoom: MAX_FIT_ZOOM },
        }}
        style={{ position: "absolute", inset: 0 }}
        // Always spelled out: crediting OpenStreetMap is the price of the map.
        attributionControl={{ compact: false }}
        dragRotate={false}
        touchPitch={false}
        onStyleData={() => {
          styleLoaded.current = true;
        }}
        // One missing tile isn't worth losing the map over; no style is.
        onError={() => {
          if (!styleLoaded.current) onUnavailable();
        }}
      >
        <Source id="trips" type="geojson" data={trips}>
          <Layer
            id="trips"
            type="line"
            paint={{
              "line-color": "#1F2A5A",
              "line-width": 3,
              "line-opacity": 0.75,
              "line-dasharray": [2, 1.5],
            }}
          />
        </Source>
        {markers.map((marker) => {
          const isSelected = marker.id === selectedId;
          return (
            <Marker
              key={marker.id}
              ref={hideWrapper}
              latitude={marker.latitude}
              longitude={marker.longitude}
              style={{ zIndex: isSelected ? 20 : 10 }}
            >
              <button
                type="button"
                title={marker.label}
                aria-label={marker.label}
                aria-pressed={isSelected}
                onClick={() => onSelect?.(marker.id)}
                className="block rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <MapMarkerView kind={marker.kind} selected={isSelected} />
              </button>
            </Marker>
          );
        })}
      </Map>
      <MapControls
        onZoomIn={() => map.current?.zoomIn()}
        onZoomOut={() => map.current?.zoomOut()}
        onShowAll={() =>
          map.current?.fitBounds(bounds, {
            padding: PADDING,
            maxZoom: MAX_FIT_ZOOM,
          })
        }
      />
    </div>
  );
}
