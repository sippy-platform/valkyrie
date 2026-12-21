import { useMemo } from "react";

import Valkyrie, { viFilterXmark, viXmark } from "@sippy-platform/valkyrie";
import clsx from "clsx";

import categories from "@/data/categories";
import icons from "@/data/icons";
import { Button } from "@/design/components/Button";
import { IconCard } from "@/design/components/IconCard";
import { Pagination } from "@/design/components/Pagination";
import { Search } from "@/design/components/Search";
import Header from "@/design/layout/LayoutElements/Header";
import { useFilters } from "@/hooks/useFilters";
import useSearch from "@/hooks/useSearch";
import { type ILibraryIcon } from "@/types";

const PAGE_SIZE = 96;

export default function Icons() {
  const filters = useFilters();

  const searchableList = useMemo(() => {
    if (filters.query.categories.length >= 1) {
      return icons.filter((icon) =>
        filters.query.categories.every((_searchCategory) => icon.categories.includes(_searchCategory as never)),
      );
    }

    return icons;
  }, [filters.query.categories]);

  const { result } = useSearch(searchableList, filters.query.search);

  // Keep the page within range, e.g. ?page=99 or a page that a narrower search no longer has
  const pageCount = Math.max(1, Math.ceil(result.length / PAGE_SIZE));
  const page = Math.min(filters.query.page, pageCount);

  return (
    <>
      <Header>
        <h1 className="font-display py-2 text-4xl font-medium text-black md:text-5xl">Icons</h1>
      </Header>
      <div className="container m-auto my-8 max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[220px_auto]">
          <div className="min-w-0 self-start md:sticky md:top-18.5 md:max-h-[calc(100dvh-74px)] md:overflow-auto">
            <div className="my-2 flex gap-0.5 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
              {categories.map((_category) => {
                const categoryIcons = searchableList.filter((icon) =>
                  icon.categories.includes(_category.slug as never),
                );

                return (
                  <button
                    key={_category.slug}
                    onClick={() => filters.toggleCategory(_category.slug)}
                    aria-pressed={filters.query.categories.includes(_category.slug)}
                    data-selected={filters.query.categories.includes(_category.slug) || undefined}
                    data-noicons={categoryIcons.length === 0 ? true : undefined}
                    className={clsx(
                      "group grid h-8 shrink-0 grid-cols-[min-content_auto_min-content] items-center gap-2 rounded-sm px-2.5 text-start text-sm hover:cursor-pointer hover:bg-blue-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-500 data-selected:focus-visible:outline-blue-700",
                      {
                        "bg-blue-500 text-white hover:bg-blue-600": filters.query.categories.includes(_category.slug),
                      },
                    )}
                  >
                    <Valkyrie
                      icon={_category.icon}
                      className="text-blue-600 group-data-noicons:opacity-50 group-data-selected:text-white"
                    />
                    <span className="truncate group-data-noicons:opacity-50">{_category.title}</span>
                    <span className="font-display text-blue-600 group-data-noicons:opacity-50 group-data-selected:text-white">
                      {categoryIcons.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <h2 className="font-display text-3xl font-medium">{result.length} icons</h2>
                <span className="text-zinc-600">
                  Page {page} of {pageCount}
                </span>
              </div>

              <div className="flex gap-1">
                <Search
                  placeholder="Search"
                  aria-label="Search icons"
                  value={filters.searchValue}
                  onValueChange={(value) => filters.setSearch(value)}
                />
                <Button
                  icon
                  variant="secondary"
                  disabled={filters.searchValue === "" && filters.query.categories.length === 0}
                  onClick={() => filters.resetQuery()}
                  aria-label="Clear search and filters"
                >
                  <Valkyrie icon={viFilterXmark} />
                </Button>
              </div>
            </div>
            {(filters.query.search || filters.query.categories.length >= 1) && (
              <div className="flex flex-wrap gap-1">
                {filters.query.search && (
                  <div className="font-display flex items-center gap-1 rounded-full bg-zinc-100 py-1 ps-2.5 pe-1 text-sm">
                    "{filters.query.search}"
                    <button
                      className="text-md flex size-6 cursor-pointer items-center justify-center rounded-full bg-transparent hover:bg-zinc-300"
                      onClick={() => filters.setSearch("")}
                    >
                      <Valkyrie icon={viXmark} /> <span className="sr-only">Clear search</span>
                    </button>
                  </div>
                )}
                {filters.query.categories.map((category) => (
                  <div
                    key={category}
                    className="font-display flex items-center gap-1 rounded-full bg-zinc-100 py-1 ps-2.5 pe-1 text-sm"
                  >
                    {category}
                    <button
                      className="text-md flex size-6 cursor-pointer items-center justify-center rounded-full bg-transparent hover:bg-zinc-300"
                      onClick={() => filters.toggleCategory(category)}
                    >
                      <Valkyrie icon={viXmark} /> <span className="sr-only">Remove category {category}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(9rem,100%),1fr))] gap-2">
              {result.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((icon: ILibraryIcon) => (
                <IconCard key={icon.slug} icon={icon} />
              ))}
            </div>

            {result.length > 0 && (
              <Pagination count={pageCount} page={page} onChange={(_, page) => filters.setPage(page)} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
