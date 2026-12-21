import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import { useDebouncer } from "@tanstack/react-pacer";

type ParamsUpdater = (params: URLSearchParams) => void;

function parsePage(value: string | null) {
  const page = Number(value);

  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = useMemo(
    () => ({
      page: parsePage(searchParams.get("page")),
      search: searchParams.get("search") ?? "",
      categories: searchParams.getAll("categories"),
    }),
    [searchParams],
  );

  // The input value runs ahead of the debounced URL while typing; start from the URL so ?search= links fill the box
  const [searchValue, setSearchValue] = useState(query.search);
  const [syncedSearch, setSyncedSearch] = useState(query.search);

  // When the URL's search changes on its own (back/forward, a link), show it in the box
  if (query.search !== syncedSearch) {
    setSyncedSearch(query.search);
    setSearchValue(query.search);
  }

  const updateParams = useCallback(
    (updater: ParamsUpdater) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        updater(next);
        return next;
      });
    },
    [setSearchParams],
  );

  // Only typing is debounced; clicks (pages, categories, reset) update the URL right away
  const searchDebouncer = useDebouncer(updateParams, { wait: 300 });

  const setPage = useCallback(
    (page: number) => {
      updateParams((params) => params.set("page", String(page)));
    },
    [updateParams],
  );

  const setSearch = useCallback(
    (value: string) => {
      setSearchValue(value);

      const apply: ParamsUpdater = (params) => {
        params.delete("page");
        if (value) {
          params.set("search", value);
        } else {
          params.delete("search");
        }
      };

      // Clearing the search is a deliberate action, so don't make it wait
      if (value) {
        searchDebouncer.maybeExecute(apply);
      } else {
        searchDebouncer.cancel();
        updateParams(apply);
      }
    },
    [searchDebouncer, updateParams],
  );

  const toggleCategory = useCallback(
    (category: string) => {
      updateParams((params) => {
        const current = params.getAll("categories");
        const next = current.includes(category)
          ? current.filter((_category) => _category !== category)
          : [...current, category];

        params.delete("page");
        params.delete("categories");
        next.forEach((_category) => params.append("categories", _category));
      });
    },
    [updateParams],
  );

  const resetQuery = useCallback(() => {
    // Drop a search that is still waiting, or it would bring the old query back after the reset
    searchDebouncer.cancel();
    setSearchValue("");
    updateParams((params) => {
      params.delete("search");
      params.delete("page");
      params.delete("categories");
    });
  }, [searchDebouncer, updateParams]);

  return {
    query,
    searchValue,
    setPage,
    setSearch,
    toggleCategory,
    resetQuery,
  };
}
