import { useEffect, useMemo, useState } from "react";
import { createSearchParams, NavLink, useNavigate, useParams } from "react-router";

import { Input } from "@base-ui/react";
import Valkyrie, { viArrowLeft, viXmark } from "@sippy-platform/valkyrie";

import NotFound from "@/app/Error";
import icons from "@/data/icons";
import { Button } from "@/design/components/Button";
import Codeblock from "@/design/components/Codeblock";
import { IconCard } from "@/design/components/IconCard";
import { LargeIconGrid } from "@/design/components/LargeIconGrid";
import Header from "@/design/layout/LayoutElements/Header";
import { type IIcon, type ILibraryIcon } from "@/types";

export default function Icon() {
  const navigate = useNavigate();
  const { slug } = useParams();

  // Unknown slugs get the 404 page below instead of a blank page and a failed fetch
  const viIcon = useMemo(() => icons.find((icon) => icon.slug === slug), [slug]);
  const reactImport = viIcon?.component ?? "";

  // Remember which slug the metadata belongs to, so the previous icon's title never shows on the next icon's page
  const [metadata, setMetadata] = useState<{ slug: string; data: IIcon } | null>(null);
  const icon = metadata && metadata.slug === slug ? metadata.data : null;
  const firstCategory = icon?.categories?.[0];

  useEffect(() => {
    if (!viIcon) {
      return;
    }

    const controller = new AbortController();

    fetch(`data/icons/${viIcon.slug}.json`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        return res.json() as Promise<IIcon>;
      })
      .then((data) => setMetadata({ slug: viIcon.slug, data }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error(`Could not load the metadata of icon "${viIcon.slug}"`, error);
        }
      });

    return () => controller.abort();
  }, [viIcon]);

  const categoryIcons = useMemo(() => {
    if (firstCategory) {
      return icons.filter((icon) => icon.categories.includes(firstCategory as never));
    }

    return icons;
  }, [firstCategory]);

  if (!viIcon) {
    return <NotFound />;
  }

  return (
    <>
      <Header>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex grow flex-col items-start justify-start gap-2">
            <Button icon plain onClick={() => navigate("/icons")} aria-label="Back to all icons">
              <Valkyrie icon={viArrowLeft} />
            </Button>
            <h1 className="font-display text-4xl font-medium md:text-5xl">{icon?.title ?? viIcon.slug}</h1>

            {(icon?.categories || icon?.tags) && (
              <div className="flex gap-1">
                {icon?.categories?.map((cat) => (
                  <NavLink
                    key={cat}
                    to={`/icons?${createSearchParams({ categories: cat })}`}
                    className="font-display flex items-center gap-1 rounded-full bg-blue-500 px-2.5 py-1 text-xs text-white hover:bg-blue-600"
                  >
                    {cat}
                  </NavLink>
                ))}
                {icon?.tags?.map((tag) => (
                  <div
                    key={tag}
                    className="font-display flex items-center gap-1 rounded-full bg-zinc-50 px-2.5 py-1 text-xs"
                  >
                    {tag}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 flex items-center justify-center gap-3">
              {icon?.created && (
                <div className="flex gap-2">
                  <p className="text-sm">Created</p>{" "}
                  <div className="font-display flex items-center gap-1 rounded-full border border-blue-300 bg-blue-200 px-1.5 py-px text-xs text-blue-600">
                    {icon?.created}
                  </div>
                </div>
              )}
              {icon?.updated && (
                <div className="flex gap-2">
                  <p className="text-sm">Last updated</p>{" "}
                  <div className="font-display flex items-center gap-1 rounded-full border border-blue-300 bg-blue-200 px-1.5 py-px text-xs text-blue-600">
                    {icon?.updated}
                  </div>
                </div>
              )}
            </div>
          </div>
          <LargeIconGrid icon={viIcon.icon} />
        </div>
      </Header>
      <div className="container m-auto my-8 max-w-7xl px-4">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h3 className="font-display text-2xl font-medium">Usage</h3>
            <Codeblock>
              {`import Valkyrie, { ${reactImport} } from "@sippy-platform/valkyrie";
// or
import { ${reactImport} } from "@sippy-platform/valkyrie/icons/${slug}";

<Valkyrie icon={${reactImport}} />`}
            </Codeblock>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="font-display text-2xl font-medium">Examples</h3>
            <div className="grid auto-rows-[140px] grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              <div className="order-1 flex items-center justify-center rounded-lg border border-blue-600 bg-blue-500 text-white">
                <div className="flex flex-col items-center justify-center gap-2">
                  <Valkyrie icon={viIcon.icon} bounce className="text-4xl" />
                  <p className="text-base/5">Bounce</p>
                </div>
              </div>
              <div className="order-2 col-span-2 flex min-w-0 items-center justify-center rounded-lg border border-blue-300 bg-zinc-100">
                <div className="flex max-w-full min-w-0 flex-row flex-nowrap items-center gap-4 px-4 text-blue-600">
                  <Valkyrie icon={viIcon.icon} className="text-4xl" />
                  <span className="truncate text-4xl">{icon?.title}</span>
                </div>
              </div>
              <div className="order-3 col-span-2 flex items-center justify-center rounded-lg border border-blue-400 bg-blue-300 text-blue-800">
                <div className="flex flex-row gap-20">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Valkyrie icon={viIcon.icon} spin className="text-4xl" />
                    <p className="text-base/5">Spin</p>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Valkyrie icon={viIcon.icon} spin="pulse" className="text-4xl" />
                    <p className="text-base/5">Pulse</p>
                  </div>
                </div>
              </div>
              <div className="order-4 flex items-center justify-center rounded-lg border border-blue-300 bg-zinc-100 p-4 md:order-2 lg:order-4">
                <div className="flex h-9 w-56 flex-row items-center justify-center rounded-md border border-zinc-300 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-blue-600">
                  <Valkyrie icon={viIcon.icon} className="ms-2.5" />
                  <Input className="h-9 w-full px-2 text-base outline-0" placeholder={icon?.title} />
                </div>
              </div>
              <div className="order-6 flex items-center justify-center rounded-lg border border-blue-300 bg-zinc-100 sm:order-10 lg:order-5">
                <div className="flex size-12 items-center justify-center rounded-full border border-blue-600 bg-blue-500 text-xl text-white">
                  <Valkyrie icon={viIcon.icon} />
                </div>
              </div>
              <div className="order-7 col-span-2 flex items-center justify-center rounded-lg border border-blue-300 bg-blue-100 text-blue-800 sm:col-span-3 md:col-span-2 lg:col-span-3">
                <div className="flex flex-row gap-20">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Valkyrie icon={viIcon.icon} rotate={90} className="text-4xl" />
                    <p className="text-base/5 text-blue-800">90°</p>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Valkyrie icon={viIcon.icon} rotate={180} className="text-4xl" />
                    <p className="text-base/5 text-blue-800">180°</p>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Valkyrie icon={viIcon.icon} rotate={270} className="text-4xl" />
                    <p className="text-base/5 text-blue-800">270°</p>
                  </div>
                </div>
              </div>
              <div className="order-8 flex items-center justify-center rounded-lg border border-blue-300 bg-zinc-100">
                <div className="flex size-12 items-center justify-center rounded-lg border border-blue-300 bg-blue-200 text-xl text-blue-600">
                  <Valkyrie icon={viIcon.icon} />
                </div>
              </div>
              <div className="order-9 flex items-center justify-center rounded-lg border border-blue-950 bg-blue-800 text-white">
                <div className="flex flex-col items-center justify-center gap-2">
                  <Valkyrie icon={viIcon.icon} beat className="text-4xl" />
                  <p className="text-base/5">Beat</p>
                </div>
              </div>
              <div className="order-10 col-span-2 flex items-center justify-center rounded-lg border border-blue-600 bg-blue-500 text-white sm:col-span-3 md:order-8 md:col-span-2 lg:order-10 lg:col-span-3">
                <div className="flex flex-row gap-20">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Valkyrie icon={viIcon.icon} flip className="text-4xl" />
                    <p className="text-base/5">Flip</p>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Valkyrie icon={viIcon.icon} flip="x" className="text-4xl" />
                    <p className="text-base/5">X</p>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Valkyrie icon={viIcon.icon} flip="y" className="text-4xl" />
                    <p className="text-base/5">Y</p>
                  </div>
                </div>
              </div>
              <div className="order-1 flex items-center justify-center rounded-lg border border-blue-300 bg-blue-100 text-blue-800 sm:order-11">
                <Button>
                  <Valkyrie icon={viIcon.icon} /> Button
                </Button>
              </div>
              <div className="order-12 col-span-2 flex items-center justify-center rounded-lg border border-blue-300 bg-zinc-100">
                <div className="flex flex-row items-center gap-3 rounded-md border border-blue-300 bg-blue-200 p-3 text-blue-500">
                  <Valkyrie icon={viIcon.icon} />
                  <span className="text-sm font-medium">Hi! We're demoing you an icon.</span>
                  <Button size="sm" icon aria-label="Close">
                    <Valkyrie icon={viXmark} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
          {firstCategory && categoryIcons.length >= 1 && (
            <div className="flex flex-col gap-3">
              <h3 className="font-display text-2xl font-medium">
                More icons in{" "}
                <NavLink
                  to={`/icons?${createSearchParams({ categories: firstCategory })}`}
                  className="text-blue-600 decoration-blue-600 underline-offset-2 hover:underline hover:decoration-2"
                >
                  {firstCategory}
                </NavLink>
              </h3>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(9rem,100%),1fr))] gap-2">
                {categoryIcons.slice(0, 28).map((icon: ILibraryIcon) => (
                  <IconCard key={icon.slug} icon={icon} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
