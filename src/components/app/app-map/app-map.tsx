"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { DrawnMap } from "./drawn-map";
import { GoogleMap } from "./google-map";
import type { MapLine, MapMarker } from "./types";

export type { MapLine, MapMarker } from "./types";

// Only the live map needs it, and it can't render on the server.
const StreetMap = dynamic(() => import("./street-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-80 w-full items-center justify-center bg-background text-sm text-muted-foreground">
      Loading the map…
    </div>
  ),
});

/**
 * The portal's map. Google Maps with a key, otherwise a free OpenStreetMap
 * one, and a drawn map of Colombo when that can't load. Use this, never one
 * of the three directly.
 */
export function AppMap(props: {
  apiKey?: string;
  mapId?: string;
  markers: MapMarker[];
  lines?: MapLine[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const { apiKey, mapId, ...rest } = props;
  const [streetsUnavailable, setStreetsUnavailable] = useState(false);

  if (apiKey) return <GoogleMap apiKey={apiKey} mapId={mapId} {...rest} />;
  if (streetsUnavailable) return <DrawnMap {...rest} />;
  return (
    <StreetMap {...rest} onUnavailable={() => setStreetsUnavailable(true)} />
  );
}
