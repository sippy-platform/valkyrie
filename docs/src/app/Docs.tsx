import { Outlet } from "react-router";

import Header from "@/design/layout/LayoutElements/Header";

import DocsNavigation from "./Docs/Navigation";

export default function Docs() {
  return (
    <>
      <Header>
        <h1 className="font-display py-2 text-4xl font-medium text-black md:text-5xl">Documentation</h1>
      </Header>
      <div className="container m-auto my-8 max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[220px_auto]">
          <div className="self-start md:sticky md:top-22.5 md:max-h-[calc(100dvh-90px)] md:overflow-auto">
            <DocsNavigation />
          </div>
          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </>
  );
}
