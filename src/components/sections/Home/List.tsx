"use client";

import ContentTypeSelection from "@/components/ui/other/ContentTypeSelection";
import { tmdb } from "@/api/tmdb-client";
import { siteConfig } from "@/config/site";
import { Spinner } from "@heroui/react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import Link from "next/link";
import { Suspense } from "react";
const HomeList = dynamic(() => import("@/components/sections/Shared/HomeList"));
const HomeHero = dynamic(() => import("@/components/sections/Home/Hero"));

const HomePageList: React.FC = () => {
  const { movies, tvShows } = siteConfig.queryLists;
  const [content] = useQueryState(
    "content",
    parseAsStringLiteral(["movie", "tv"]).withDefault("movie"),
  );
  const { data: genres } = useQuery({
    queryKey: ["home-genres", content],
    queryFn: () => (content === "movie" ? tmdb.genres.movies() : tmdb.genres.tvShows()),
  });

  return (
    <div className="flex flex-col gap-0">
      <HomeHero content={content} />
      <div className="relative z-20 -mt-8 flex flex-col gap-8 pb-12 md:-mt-12 md:gap-10">
        <div className="flex flex-col gap-4 px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p className="hidden text-sm font-bold tracking-wide text-white sm:block">Browse titles</p>
            <ContentTypeSelection
              className="justify-center"
              classNames={{
                tabList: "mx-auto rounded-none border-b border-white/15 bg-transparent p-0",
                cursor: "h-[3px] rounded-full bg-[#e50914]",
                tab: "h-11 px-5 md:px-7",
                tabContent: "pb-0 text-white/55 group-data-[selected=true]:text-white",
              }}
            />
          </div>
          <nav aria-label="Browse by genre" className="flex gap-2 overflow-x-auto pb-2">
            <Link
              href={`/discover?content=${content}`}
              className="shrink-0 rounded-full bg-[#e50914] px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#b20710]"
            >
              All
            </Link>
            {genres?.genres.slice(0, 9).map((genre) => (
              <Link
                href={`/discover?genres=${genre.id}&content=${content}`}
                key={genre.id}
                className="shrink-0 rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/80 transition-colors hover:border-white hover:bg-white/10 hover:text-white"
              >
                {genre.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="relative flex min-h-32 flex-col gap-10 md:gap-14">
          <Suspense
            fallback={
              <Spinner
                size="lg"
                variant="simple"
                className="absolute-center"
                color="primary"
              />
            }
          >
            {content === "movie" && (
              <>
                {movies.slice(0, 2).map((movie) => (
                  <HomeList key={movie.name} type="movie" {...movie} />
                ))}
                {genres?.genres.map((genre) => (
                  <HomeList
                    key={`movie-genre-${genre.id}`}
                    type="movie"
                    name={`${genre.name} Movies`}
                    param="discover"
                    seeAllHref={`/discover?genres=${genre.id}&content=movie`}
                    query={() => tmdb.discover.movie({ with_genres: String(genre.id) })}
                  />
                ))}
                {movies.slice(2).map((movie) => (
                  <HomeList key={movie.name} type="movie" {...movie} />
                ))}
              </>
            )}
            {content === "tv" && tvShows.map((tv) => <HomeList key={tv.name} type="tv" {...tv} />)}
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default HomePageList;
