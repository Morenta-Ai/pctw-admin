"use client";

import { Maximize2, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Zoom and "show everything", shared by the street map and the drawn map. */
export function MapControls({
  onZoomIn,
  onZoomOut,
  onShowAll,
  canZoomIn = true,
  canZoomOut = true,
}: {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onShowAll: () => void;
  canZoomIn?: boolean;
  canZoomOut?: boolean;
}) {
  return (
    <div className="absolute top-3 right-3 z-30 flex flex-col gap-1">
      <Button
        size="icon"
        variant="outline"
        aria-label="Zoom in"
        disabled={!canZoomIn}
        onClick={onZoomIn}
      >
        <Plus />
      </Button>
      <Button
        size="icon"
        variant="outline"
        aria-label="Zoom out"
        disabled={!canZoomOut}
        onClick={onZoomOut}
      >
        <Minus />
      </Button>
      <Button
        size="icon"
        variant="outline"
        aria-label="Show everything"
        onClick={onShowAll}
      >
        <Maximize2 />
      </Button>
    </div>
  );
}
