"use client";

import Sidebar from "@/components/ui/layout/Sidebar";
import TopNavbar from "@/components/ui/layout/TopNavbar";
import { SpacingClasses } from "@/utils/constants";
import { cn } from "@/utils/helpers";
import { usePathname } from "next/navigation";

/** The app chrome (navbars, sidebar). The setup screen is shown without it. */
const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathName = usePathname();

  if (pathName === "/setup") return <>{children}</>;

  const isHome = pathName === "/";

  return (
    <>
      <TopNavbar />
      <Sidebar>
        <main
          className={cn(
            "container mx-auto max-w-full",
            isHome ? "px-0 py-0" : SpacingClasses.main,
          )}
        >
          {children}
        </main>
      </Sidebar>
    </>
  );
};

export default AppShell;
