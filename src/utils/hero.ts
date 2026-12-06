import { heroui } from "@heroui/react";

export default heroui({
  themes: {
    light: {
      colors: {
        primary: {
          DEFAULT: "#E50914",
          foreground: "#FFFFFF",
        },
        //@ts-expect-error this is a custom color name
        "secondary-background": "#F4F4F5",
      },
    },
    dark: {
      colors: {
        background: "#080808",
        primary: {
          DEFAULT: "#E50914",
          foreground: "#FFFFFF",
        },
        //@ts-expect-error this is a custom color name
        "secondary-background": "#141414",
      },
    },
  },
});
