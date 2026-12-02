import type { CountryConfiguration, TMDB } from "tmdb-ts";

type Params = Record<string, string | number | undefined>;
type MovieDiscoverResult = Awaited<ReturnType<TMDB["discover"]["movie"]>>;
type TvShowDiscoverResult = Awaited<ReturnType<TMDB["discover"]["tvShow"]>>;
type PersonSearchResult = Awaited<ReturnType<TMDB["search"]["people"]>>;

/**
 * Fetches TMDB data through our `/api/tmdb` route, which adds the visitor's token (kept in an
 * httpOnly cookie) so it never reaches page scripts. Query keys are sorted to keep URLs (and
 * browser cache keys) stable.
 */
const get = async <T>(path: string, params: Params = {}): Promise<T> => {
  const search = new URLSearchParams();
  Object.keys(params)
    .sort()
    .forEach((key) => {
      const value = params[key];
      if (value !== undefined && value !== "") search.set(key, String(value));
    });

  const query = search.toString();
  const response = await fetch(`/api/tmdb/${path}${query ? `?${query}` : ""}`);

  if (response.status === 401 && typeof window !== "undefined") {
    // missing or rejected token: go to setup and come back here afterwards
    const here = window.location.pathname + window.location.search;
    window.location.replace(`/setup?reason=invalid&next=${encodeURIComponent(here)}`);
    return new Promise<T>(() => {}); // the page is navigating away, so never settle
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message =
      body?.status_message ??
      (response.status === 429
        ? "Too many requests. Please wait a moment."
        : response.status === 502
          ? "TMDB is temporarily unavailable."
          : response.statusText || "Couldn't load TMDB data.");
    return Promise.reject(new Error(message));
  }
  return response.json();
};

const pageOnly = (options?: { page?: number }) => ({ page: options?.page });

const details = (type: "movie" | "tv") => (id: number, appendToResponse?: string[]) =>
  get(`${type}/${id}`, {
    append_to_response: appendToResponse?.join(","),
    // images of every language are the heaviest part of the response, keep only what we show
    include_image_language: appendToResponse?.includes("images") ? "en,null" : undefined,
  });

/** Browser-safe subset of `tmdb-ts` with the same method signatures. */
export const tmdb = {
  movies: {
    details: details("movie") as TMDB["movies"]["details"],
    popular: ((options) => get("movie/popular", pageOnly(options))) as TMDB["movies"]["popular"],
    nowPlaying: ((options) =>
      get("movie/now_playing", pageOnly(options))) as TMDB["movies"]["nowPlaying"],
    upcoming: ((options) => get("movie/upcoming", pageOnly(options))) as TMDB["movies"]["upcoming"],
    topRated: ((options) =>
      get("movie/top_rated", pageOnly(options))) as TMDB["movies"]["topRated"],
  },
  tvShows: {
    details: details("tv") as TMDB["tvShows"]["details"],
    season: ((id, season) => get(`tv/${id}/season/${season}`)) as TMDB["tvShows"]["season"],
    popular: ((options) => get("tv/popular", pageOnly(options))) as TMDB["tvShows"]["popular"],
    onTheAir: ((options) => get("tv/on_the_air", pageOnly(options))) as TMDB["tvShows"]["onTheAir"],
    topRated: ((options) => get("tv/top_rated", pageOnly(options))) as TMDB["tvShows"]["topRated"],
  },
  trending: {
    trending: ((mediaType, timeWindow, options) =>
      get(
        `trending/${mediaType}/${timeWindow}`,
        pageOnly(options),
      )) as TMDB["trending"]["trending"],
  },
  configuration: {
    countries: () => get<CountryConfiguration[]>("configuration/countries"),
  },
  discover: {
    movie: (options?: {
      page?: number;
      with_genres?: string;
      with_origin_country?: string;
      with_cast?: string;
    }) =>
      get<MovieDiscoverResult>("discover/movie", {
        page: options?.page,
        with_genres: options?.with_genres,
        with_origin_country: options?.with_origin_country,
        with_cast: options?.with_cast,
      }),
    tvShow: (options?: { page?: number; with_genres?: string; with_origin_country?: string }) =>
      get<TvShowDiscoverResult>("discover/tv", {
        page: options?.page,
        with_genres: options?.with_genres,
        with_origin_country: options?.with_origin_country,
      }),
  },
  search: {
    movies: ((options) =>
      get("search/movie", {
        query: options.query,
        page: options.page,
      })) as TMDB["search"]["movies"],
    people: ((options) =>
      get<PersonSearchResult>("search/person", {
        query: options.query,
        page: options.page,
      })) as TMDB["search"]["people"],
    tvShows: ((options) =>
      get("search/tv", { query: options.query, page: options.page })) as TMDB["search"]["tvShows"],
  },
  genres: {
    movies: (() => get("genre/movie/list")) as TMDB["genres"]["movies"],
    tvShows: (() => get("genre/tv/list")) as TMDB["genres"]["tvShows"],
  },
};
