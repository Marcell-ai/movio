import { PlayersProps } from "@/types";

type PlayerSource = PlayersProps["source"];

export type PlayerProvider = Omit<PlayersProps, "source"> & {
  enabled: boolean;
  movie: (id: string | number, startAt?: number) => PlayerSource;
  tv: (id: string | number, season: number, episode: number, startAt?: number) => PlayerSource;
};

export const playerProviders: PlayerProvider[] = [
  {
    title: "Vidrift",
    enabled: true,
    movie: (id) =>
      `https://embed.vidrift.net/embed/movie/${id}?title=true&hide=next%2Cepisodes%2Ccast`,
    tv: (id, season, episode) =>
      `https://embed.vidrift.net/embed/tv/${id}/${season}/${episode}?title=true&hide=next%2Cepisodes%2Ccast`,
  },
  {
    title: "VidSrc",
    enabled: true,
    movie: (id) => `https://vsembed.su/embed/movie/${id}?autoplay=1`,
    tv: (id, season, episode) =>
      `https://vsembed.su/embed/tv/${id}/${season}/${episode}?autoplay=1`,
  },
  {
    title: "Vidfast",
    enabled: true,
    movie: (id) => `https://vidfast.vc/movie/${id}?autoPlay=true&poster=true&title=true&pip=hide`,
    tv: (id, season, episode) =>
      `https://vidfast.vc/tv/${id}/${season}/${episode}?autoPlay=true&poster=true&title=true&pip=hide`,
  },
  {
    title: "Vidlove",
    enabled: true,
    movie: (id) =>
      `https://player.vidlove.cc/embed/movie/${id}?autoplay=true&autonext=false&tour=true&showNextEpisode=false&hideautonext=true&hidenextbutton=true`,
    tv: (id, season, episode) =>
      `https://player.vidlove.cc/embed/tv/${id}/${season}/${episode}?autoplay=true&autonext=false&tour=true&showNextEpisode=false&hideautonext=true&hidenextbutton=true`,
  },
  {
    title: "Aether",
    enabled: true,
    movie: (id) => `https://aether.ist/media/tmdb-movie-${id}`,
    tv: (id, season, episode) => `https://aether.ist/media/tmdb-tv-${id}/${season}/${episode}`,
  },
  {
    title: "Vidnest",
    enabled: true,
    movie: (id) => `https://vidnest.fun/movie/${id}`,
    tv: (id, season, episode) => `https://vidnest.fun/tv/${id}/${season}/${episode}`,
  },
  {
    title: "Frembed",
    enabled: true,
    movie: (id) => `https://frembed.uno/embed/movie/${id}`,
    tv: (id, season, episode) =>
      `https://frembed.uno/embed/serie/${id}?sa=${season}&epi=${episode}`,
  },
];
