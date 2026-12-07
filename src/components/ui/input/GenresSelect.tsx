import { tmdb } from "@/api/tmdb-client";
import { ContentType } from "@/types";
import { cn } from "@/utils/helpers";
import { dropdownSelectClassNames } from "@/components/ui/input/selectStyles";
import { Select, SelectItem, SelectProps } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";

interface GenresSelectProps extends Omit<SelectProps, "children" | "selectionMode"> {
  type?: ContentType;
  onGenreChange?: (genres: Set<string> | null) => void;
}

const getQuery = (type: ContentType) => {
  return type === "movie" ? tmdb.genres.movies() : tmdb.genres.tvShows();
};

const GenresSelect: React.FC<GenresSelectProps> = ({
  type = "movie",
  onGenreChange,
  isLoading,
  label = "Genres",
  placeholder = "Select genres",
  classNames: customClassNames,
  ...props
}) => {
  const { data, isPending } = useQuery({
    queryFn: () => getQuery(type),
    queryKey: ["get-genre-select", type],
  });

  const GENRES = data?.genres || [];

  return (
    <Select
      {...props}
      size="sm"
      variant="bordered"
      isLoading={isPending || isLoading}
      selectionMode="multiple"
      aria-label={props["aria-label"] ?? (typeof label === "string" ? label : "Genres")}
      placeholder={placeholder}
      className={cn("max-w-xs", props.className)}
      classNames={{
        ...dropdownSelectClassNames,
        ...customClassNames,
        trigger: cn(dropdownSelectClassNames.trigger, customClassNames?.trigger),
        innerWrapper: cn(dropdownSelectClassNames.innerWrapper, customClassNames?.innerWrapper),
        value: cn(dropdownSelectClassNames.value, customClassNames?.value),
        selectorIcon: cn(dropdownSelectClassNames.selectorIcon, customClassNames?.selectorIcon),
      }}
      onChange={({ target }) =>
        onGenreChange?.(
          target.value === ""
            ? null
            : new Set(target.value.split(",").filter((genre) => genre !== "")),
        )
      }
    >
      {GENRES.map(({ id, name }) => {
        return <SelectItem key={id}>{name}</SelectItem>;
      })}
    </Select>
  );
};

export default GenresSelect;
