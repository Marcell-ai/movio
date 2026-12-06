// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MovieDetails } from "tmdb-ts/dist/types/movies";

const { setSelectedSource } = vi.hoisted(() => ({
  setSelectedSource: vi.fn(),
}));

vi.mock("@heroui/react", () => ({
  Card: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Skeleton: () => null,
}));

vi.mock("@mantine/hooks", () => ({
  useDisclosure: () => [false, { open: vi.fn(), close: vi.fn(), toggle: vi.fn() }],
  useDocumentTitle: vi.fn(),
  useIdle: () => false,
  useLocalStorage: ({ key, defaultValue }: { key: string; defaultValue?: unknown }) => [
    key === "ads-warning-seen" ? true : defaultValue,
    vi.fn(),
  ],
}));

vi.mock("next/dynamic", () => ({ default: () => () => null }));
vi.mock("nuqs", () => ({
  parseAsInteger: { withDefault: () => ({}) },
  useQueryState: () => [0, setSelectedSource],
}));
vi.mock("@/hooks/useBreakpoints", () => ({ default: () => ({ mobile: true }) }));

import MoviePlayer from "@/components/sections/Movie/Player/Player";

describe("MoviePlayer source fallback", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.useFakeTimers();
    setSelectedSource.mockClear();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ providers: [] }),
      }),
    );
  });

  it("does not switch a loaded player after its fallback timeout or an iframe error", async () => {
    render(
      <MoviePlayer
        movie={
          {
            id: 603,
            title: "The Matrix",
            original_language: "en",
            original_title: "The Matrix",
          } as MovieDetails
        }
      />,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const iframe = screen.getByTitle("Vidrift video player");
    fireEvent.load(iframe);

    await act(async () => {
      vi.advanceTimersByTime(20_000);
    });
    fireEvent.error(iframe);

    expect(setSelectedSource).not.toHaveBeenCalled();
  });
});
