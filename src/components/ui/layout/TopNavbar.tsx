"use client";

import BackButton from "@/components/ui/button/BackButton";
import { siteConfig } from "@/config/site";
import { cn } from "@/utils/helpers";
import { Button, Navbar, NavbarBrand, NavbarContent, NavbarItem } from "@heroui/react";
import { useClickOutside } from "@mantine/hooks";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdClose, MdMenu } from "react-icons/md";
import FullscreenToggleButton from "../button/FullscreenToggleButton";
import ThemeSwitchDropdown from "../input/ThemeSwitchDropdown";
import BrandLogo from "../other/BrandLogo";

const TopNavbar = () => {
  const pathName = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathName;
  const hrefs = siteConfig.navItems.map((item) => item.href);
  const show = hrefs.includes(pathName);
  const isHome = pathName === "/";
  const tv = pathName.includes("/tv/");
  const player = pathName.includes("/player");
  const menuRef = useClickOutside<HTMLDivElement>(() => setMenuPath(null));

  if (player) return null;

  return (
    <Navbar
      disableScrollHandler
      isBlurred={false}
      position={isHome ? "static" : "sticky"}
      style={isHome ? { position: "fixed" } : undefined}
      maxWidth="full"
      classNames={{ wrapper: "w-full max-w-none px-4 sm:px-6 lg:px-12" }}
      className={cn(
        "inset-x-0 top-0 h-16 border-none",
        isHome
          ? "fixed z-50 bg-linear-to-b from-black/85 via-black/35 to-transparent"
          : "sticky bg-background/90 backdrop-blur-xl",
      )}
    >
      <NavbarBrand>
        {show ? (
          <BrandLogo className="text-3xl" />
        ) : (
          <BackButton href={tv ? "/?content=tv" : "/"} />
        )}
      </NavbarBrand>
      <NavbarContent className="hidden md:flex" justify="center">
        <nav className="flex items-center gap-1">
          {siteConfig.navItems.map((item) => {
            const isActive = pathName === item.href;
            return (
              <Link
                href={item.href}
                key={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-10 items-center gap-2 px-3 text-sm font-medium transition-colors",
                  isHome ? "text-white/75 hover:text-white" : "text-foreground-500 hover:text-foreground",
                  isActive &&
                    (isHome
                      ? "text-white after:absolute after:right-3 after:bottom-0 after:left-3 after:h-0.5 after:rounded-full after:bg-[#e50914]"
                      : "text-foreground"),
                )}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </NavbarContent>
      <NavbarContent justify="end">
        <NavbarItem>
          <div
            ref={menuRef}
            className="relative"
            onKeyDown={(event) => {
              if (event.key === "Escape") setMenuPath(null);
            }}
          >
            <Button
              isIconOnly
              variant="light"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-haspopup="true"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onPress={() => setMenuPath(menuOpen ? null : pathName)}
              className={isHome ? "text-white" : "text-foreground"}
            >
              {menuOpen ? <MdClose className="size-8" /> : <MdMenu className="size-8" />}
            </Button>
            {menuOpen && (
              <div
                id="site-menu"
                className="absolute top-[calc(100%+0.65rem)] right-0 z-[70] w-60 rounded-2xl border border-white/10 bg-[#141414]/95 p-3 text-white shadow-2xl backdrop-blur-2xl"
              >
                <nav aria-label="Main menu" className="flex flex-col">
                  {siteConfig.navItems.map((item) => (
                    <Link
                      href={item.href}
                      key={item.href}
                      aria-current={pathName === item.href ? "page" : undefined}
                      onClick={() => setMenuPath(null)}
                      className={cn(
                        "rounded-lg px-4 py-3 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white",
                        pathName === item.href && "font-semibold text-white",
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-2 flex items-center justify-end gap-2 border-t border-white/10 pt-2">
                  <ThemeSwitchDropdown />
                  <FullscreenToggleButton />
                </div>
              </div>
            )}
          </div>
        </NavbarItem>
      </NavbarContent>
    </Navbar>
  );
};

export default TopNavbar;
