"use client";

import { tmdb } from "@/api/tmdb-client";
import { getImageUrl, mutateMovieTitle, mutateTvShowTitle } from "@/utils/movies";
import { cn } from "@/utils/helpers";
import { ContentType } from "@/types";
import { Button, Skeleton } from "@heroui/react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MdInfoOutline, MdPlayArrow } from "react-icons/md";
import { Movie, TV } from "tmdb-ts";

type FeaturedItem = Movie | TV;

interface HomeHeroProps {
  content: ContentType;
}

const getTitle = (item: FeaturedItem, content: ContentType) =>
  content === "movie"
    ? mutateMovieTitle(item as Movie)
    : mutateTvShowTitle(item as TV);

const getDate = (item: FeaturedItem, content: ContentType) =>
  content === "movie"
    ? (item as Movie).release_date
    : (item as TV).first_air_date;

const HomeHero: React.FC<HomeHeroProps> = ({ content }) => {
  const [items, setItems] = useState<FeaturedItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const response =
          content === "movie"
            ? await tmdb.trending.trending("movie", "day")
            : await tmdb.trending.trending("tv", "day");

        if (active) {
          setItems(
            response.results
              .filter((item) => Boolean(item.backdrop_path))
              .slice(0, 8) as FeaturedItem[],
          );
          setActiveIndex(0);
        }
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [content]);

  useEffect(() => {
    if (items.length < 2) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 7_000);

    return () => window.clearInterval(interval);
  }, [items.length]);

  if (loading) {
    return <Skeleton className="h-[clamp(460px,68vw,760px)] w-full rounded-none md:h-[min(82svh,760px)]" />;
  }

  if (!items.length) return null;

  const item = items[activeIndex];
  const title = getTitle(item, content);
  const date = getDate(item, content);
  const year = date ? new Date(date).getFullYear() : "";
  const backdrop = getImageUrl(item.backdrop_path, "backdrop");
  const match = Math.round(item.vote_average * 10);

  return (
    <section
      className="relative isolate h-[clamp(460px,68vw,760px)] w-full overflow-hidden bg-black md:h-[min(82svh,760px)]"
      aria-label={`Featured ${content === "movie" ? "movies" : "TV shows"}`}
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={item.id}
          src={backdrop}
          alt=""
          aria-hidden="true"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.1 }, scale: { duration: 8 } }}
          className="absolute inset-0 size-full object-cover object-[62%_center] md:object-center"
          fetchPriority="high"
          decoding="async"
        />
      </AnimatePresence>

      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.54)_38%,rgba(0,0,0,0.08)_78%,rgba(0,0,0,0.22)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#080808_0%,rgba(8,8,8,0.8)_10%,transparent_56%,rgba(0,0,0,0.3)_100%)]" />

      <div className="relative z-10 flex h-full max-w-3xl flex-col justify-center px-6 pt-10 pb-8 sm:px-10 md:px-[8%] md:pt-14">
        <motion.div
          key={`${item.id}-copy`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-white/75 uppercase md:text-xs">
            {content === "movie" ? "Trending movie" : "Trending series"}
          </p>
          <h1 className="max-w-2xl text-4xl font-black leading-[0.98] tracking-[-0.045em] text-white uppercase min-[375px]:text-5xl sm:text-6xl md:text-7xl">
            {title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/85 md:text-sm">
            {match > 0 && <span className="font-bold text-[#e50914]">{match}% Match</span>}
            {year && <span>{year}</span>}
            <span className="rounded-sm border border-white/35 px-1.5 py-0.5 text-[10px] font-semibold">
              {content === "movie" ? "MOVIE" : "SERIES"}
            </span>
            <span className="text-white/70">★ {item.vote_average.toFixed(1)} TMDB</span>
          </div>
          <p className="mt-4 line-clamp-3 max-w-lg text-sm leading-6 text-white/80 md:mt-5 md:text-base">
            {item.overview || "Explore the story, cast, and available streaming sources."}
          </p>
          <div className="mt-6 flex items-center gap-3">
            {content === "movie" ? (
              <Button
                as={Link}
                href={`/movie/${item.id}/player`}
                color="primary"
                variant="solid"
                radius="full"
                className="h-11 bg-[#e50914] px-5 font-bold text-white hover:bg-[#b20710] md:h-12 md:px-6"
                startContent={<MdPlayArrow size={24} />}
              >
                Play
              </Button>
            ) : null}
            <Button
              as={Link}
              href={`/${content}/${item.id}`}
              variant="flat"
              radius="full"
              className="h-11 bg-white/15 px-5 font-semibold text-white backdrop-blur-md hover:bg-white/25 md:h-12"
              startContent={<MdInfoOutline size={20} />}
            >
              More info
            </Button>
          </div>
        </motion.div>
      </div>

      <div
        className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2"
        aria-label="Featured slide navigation"
      >
        {items.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Show featured ${getTitle(slide, content)}`}
            aria-current={index === activeIndex ? "true" : undefined}
            onClick={() => setActiveIndex(index)}
            className={cn(
              "h-1.5 rounded-full bg-white/35 transition-all",
              index === activeIndex ? "w-8 bg-white" : "w-1.5 hover:bg-white/70",
            )}
          />
        ))}
      </div>
    </section>
  );
};

export default HomeHero;
