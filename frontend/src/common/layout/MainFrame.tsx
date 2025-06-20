import { Outlet, useLocation } from "react-router-dom";
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
} from "@/common/layout/AppShell";
import Header from "../header/Header";
import { headerHeight } from "@/constants";

export default function MainFrame() {
  const location = useLocation();
  const isLandingPage = location.pathname === "/";
  return (
    <AppShell>
      <AppShellHeader height={headerHeight}>
        <Header />
      </AppShellHeader>
      <AppShellMain
        paddingTop={isLandingPage ? 0 : 80}
        paddingX={isLandingPage ? "px-0" : "px-12"}
      >
        <Outlet />
      </AppShellMain>

      {/* <AppShellFooter>
        <div>Hello</div>
      </AppShellFooter> */}
    </AppShell>
  );
}
