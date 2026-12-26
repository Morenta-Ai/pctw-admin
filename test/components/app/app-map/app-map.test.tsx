import { render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppMap } from "@/components/app/app-map/app-map";

const street = vi.hoisted(() => ({ available: true }));

vi.mock("@/components/app/app-map/street-map", () => ({
  default: function StreetMap({
    onUnavailable,
  }: {
    onUnavailable: () => void;
  }) {
    useEffect(() => {
      if (!street.available) onUnavailable();
    });
    return <p>street map</p>;
  },
}));
vi.mock("@/components/app/app-map/google-map", () => ({
  GoogleMap: () => <p>google map</p>,
}));

const markers = [
  {
    id: "p:1",
    kind: "pending" as const,
    label: "RT-1",
    latitude: 6.87,
    longitude: 79.86,
  },
];

describe("AppMap", () => {
  beforeEach(() => {
    street.available = true;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  it("shows the free street map without a key", async () => {
    render(<AppMap markers={markers} />);
    expect(await screen.findByText("street map")).toBeInTheDocument();
  });

  it("uses Google Maps when there is a key", () => {
    render(<AppMap apiKey="key" markers={markers} />);
    expect(screen.getByText("google map")).toBeInTheDocument();
  });

  it("draws its own map when the street map can't load", async () => {
    street.available = false;
    render(<AppMap markers={markers} />);
    expect(
      await screen.findByRole("button", { name: "RT-1" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("street map")).not.toBeInTheDocument();
  });
});
