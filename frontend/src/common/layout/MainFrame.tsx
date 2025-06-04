import { Outlet } from "react-router-dom";
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellFooter, // eslint-disable-line @typescript-eslint/no-unused-vars
} from "@/common/layout/AppShell";
import Header from "../header/Header";

export default function MainFrame() {
  return (
    <AppShell>
      <AppShellHeader height={60}>
        <Header />
      </AppShellHeader>
      <AppShellMain paddingTop={80} paddingX="px-12">
        <Outlet />
      </AppShellMain>
      {/* <AppShellFooter>
        <div>Hello</div>
      </AppShellFooter> */}
    </AppShell>
  );
}
