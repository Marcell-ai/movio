import Rating from "@/components/ui/other/Rating";
import VaulDrawer from "@/components/ui/overlay/VaulDrawer";
import useBreakpoints from "@/hooks/useBreakpoints";
import useDeviceVibration from "@/hooks/useDeviceVibration";
import { ContentType, TvShowListItem } from "@/types";
import { ACCENT } from "@/utils/accent";
import { cn } from "@/utils/helpers";
import { getImageUrl, mutateMovieTitle, mutateTvShowTitle } from "@/utils/movies";
import { Card, CardBody, CardFooter, CardHeader, Chip, Image, Tooltip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useDisclosure, useHover } from "@mantine/hooks";
import Link from "next/link";
import { useCallback } from "react";
import { useState } from "react";
import { Movie } from "tmdb-ts/dist/types";
import { useLongPress } from "use-long-press";
import MovieHoverCard from "../Movie/Cards/Hover";
import TvShowHoverCard from "../TV/Cards/Hover";

interface PosterCardProps {
  type: ContentType;
  item: Movie | TvShowListItem;
  variant?: "full" | "bordered";
}

/** Movie and TV results expose their title and release date under different field names. */
const getMeta = (type: ContentType, item: Movie | TvShowListItem) =>
  type === "movie"
    ? { title: mutateMovieTitle(item as Movie), date: (item as Movie).release_date }
    : {
        title: mutateTvShowTitle(item as TvShowListItem),
        date: (item as TvShowListItem).first_air_date,
      };

const PosterCard: React.FC<PosterCardProps> = ({ type, item, variant = "full" }) => {
  const { hovered, ref } = useHover();
  const [opened, handlers] = useDisclosure(false);
  const { title, date } = getMeta(type, item);
  const releaseYear = new Date(date).getFullYear();
  const posterImage = getImageUrl(item.poster_path);
  const [imageFailed, setImageFailed] = useState(false);
  const handleImageError = useCallback(() => setImageFailed(true), []);
  const displayedPoster = imageFailed ? "/poster-placeholder.svg" : posterImage;
  const HoverCard = type === "movie" ? MovieHoverCard : TvShowHoverCard;
  const { mobile } = useBreakpoints();
  const { startVibration } = useDeviceVibration();

  const callback = useCallback(() => {
    handlers.open();
    setTimeout(() => startVibration([100]), 300);
  }, [handlers, startVibration]);

  const longPress = useLongPress(mobile ? callback : null, {
    cancelOnMovement: true,
    threshold: 300,
  });

  return (
    <>
      <Tooltip
        isDisabled={mobile}
        showArrow
        className="bg-secondary-background p-0"
        shadow="lg"
        delay={1000}
        placement="right-start"
        content={<HoverCard id={item.id} />}
      >
        <Link
          href={`/${type}/${item.id}`}
          prefetch={false}
          ref={ref}
          className="block w-full max-w-[190px]"
          {...longPress()}
        >
          {variant === "full" && (
            <div className="group w-full text-white">
              <div
                className={cn(
                  "motion-preset-focus relative aspect-2/3 w-full overflow-hidden rounded-xl bg-[#141414] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(0,0,0,0.45)]",
                  ACCENT[type].cardBorder,
                )}
              >
                {hovered && (
                  <Icon
                    icon="line-md:play-filled"
                    width="64"
                    height="64"
                    className="absolute-center z-20 text-white"
                  />
                )}
                {item.adult && (
                  <Chip
                    color="danger"
                    size="sm"
                    variant="flat"
                    className="absolute top-2 left-2 z-20"
                  >
                    18+
                  </Chip>
                )}
                <Image
                  alt={title}
                  src={displayedPoster}
                  loading="eager"
                  decoding="async"
                  onError={handleImageError}
                  radius="none"
                  classNames={{
                    wrapper: "absolute inset-0 z-0 size-full",
                    img: "size-full object-cover object-center !opacity-100 transition duration-300 group-hover:scale-105 group-hover:!opacity-75",
                  }}
                />
              </div>
              <div className="mt-2 flex flex-col gap-0.5">
                <h6 className="truncate text-sm font-semibold">{title}</h6>
                <div className="flex justify-between gap-2 text-xs text-white/65">
                  <p>{releaseYear}</p>
                  <Rating rate={item.vote_average} />
                </div>
              </div>
            </div>
          )}

          {variant === "bordered" && (
            <Card
              isHoverable
              fullWidth
              shadow="md"
              className="liquid-glass group bg-secondary-background/55 h-full transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_20px_45px_rgba(0,0,0,0.32)]"
            >
              <CardHeader className="flex items-center justify-center pb-0">
                <div className="relative size-full">
                  {hovered && (
                    <Icon
                      icon="line-md:play-filled"
                      width="64"
                      height="64"
                      className="absolute-center z-20 text-white"
                    />
                  )}
                  {item.adult && (
                    <Chip
                      color="danger"
                      size="sm"
                      variant="shadow"
                      className="absolute top-2 left-2 z-20"
                    >
                      18+
                    </Chip>
                  )}
                  <div className="rounded-large relative overflow-hidden">
                    <Image
                      isBlurred
                      alt={title}
                      loading="eager"
                      decoding="async"
                      className="aspect-2/3 rounded-lg object-cover object-center !opacity-100 group-hover:scale-110"
                      src={displayedPoster}
                      onError={handleImageError}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardBody className="justify-end pb-1">
                <p className="text-md truncate font-bold">{title}</p>
              </CardBody>
              <CardFooter className="justify-between pt-0 text-xs">
                <p>{releaseYear}</p>
                <Rating rate={item.vote_average} />
              </CardFooter>
            </Card>
          )}
        </Link>
      </Tooltip>

      {mobile && (
        <VaulDrawer
          backdrop="blur"
          open={opened}
          onOpenChange={handlers.toggle}
          title={title}
          hiddenTitle
        >
          <HoverCard id={item.id} fullWidth />
        </VaulDrawer>
      )}
    </>
  );
};

export default PosterCard;
