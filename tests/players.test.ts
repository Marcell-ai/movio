import { describe, expect, it } from "vitest";
import { playerProviders } from "@/config/players";
import { getMoviePlayers, getTvShowPlayers } from "@/utils/players";

describe("player providers", () => {
  it("only exposes enabled providers", () => {
    const enabled = playerProviders.filter(({ enabled }) => enabled);

    expect(getMoviePlayers(603)).toHaveLength(enabled.length);
    expect(getTvShowPlayers(1399, 1, 1)).toHaveLength(enabled.length);
  });

  it("does not put undefined start times in player URLs", () => {
    expect(getMoviePlayers(603).every(({ source }) => !source.includes("undefined"))).toBe(true);
    expect(getTvShowPlayers(1399, 1, 1).every(({ source }) => !source.includes("undefined"))).toBe(
      true,
    );
  });

  it("uses the configured source routes for movies and episodes", () => {
    expect(getMoviePlayers(603)[0].source).toContain("https://embed.vidrift.net/embed/movie/603");
    expect(getTvShowPlayers(1399, 1, 1)[0].source).toContain(
      "https://embed.vidrift.net/embed/tv/1399/1/1",
    );
  });

  it("includes origins for runtime health filtering", () => {
    expect(getMoviePlayers(603)[0].origin).toBe("https://embed.vidrift.net");
    expect(getTvShowPlayers(1399, 1, 1)[0].origin).toBe("https://embed.vidrift.net");
  });

  it("excludes providers switched off in the registry", () => {
    const provider = playerProviders[0];
    const previous = provider.enabled;
    provider.enabled = false;

    expect(getMoviePlayers(603).some((player) => player.title === provider.title)).toBe(false);

    provider.enabled = previous;
  });
});
