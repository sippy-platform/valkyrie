import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import { useDebouncedCallback } from "@tanstack/react-pacer";

export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initial = {
    page: 1,
    search: "",
    categories: [] as string[],
  };

  const query = useMemo(() => {
    const page = Number(searchParams.get("page") ?? initial.page);
    const search = searchParams.get("search") ?? initial.search;
    const categories = searchParams.getAll("categories");

    return { page, search, categories };
  }, [initial.page, initial.search, searchParams]);

  // The input value runs ahead of the debounced URL while typing; start from the URL so ?search= links fill the box
  const [searchValue, setSearchValue] = useState(query.search);
  const [syncedSearch, setSyncedSearch] = useState(query.search);

  // When the URL's search changes on its own (back/forward, a link), show it in the box
  if (query.search !== syncedSearch) {
    setSyncedSearch(query.search);
    setSearchValue(query.search);
  }

  const debouncedUpdate = useDebouncedCallback(
    (updater: (params: URLSearchParams) => void) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        updater(next);
        return next;
      });
    },
    { wait: 300 },
  );

  const setPage = useCallback(
    (page: number) => {
      debouncedUpdate((params) => params.set("page", String(page)));
    },
    [debouncedUpdate],
  );

  const setSearch = useCallback(
    (value: string) => {
      setSearchValue(value);
      debouncedUpdate((params) => {
        params.set("page", "1");
        if (value) {
          params.set("search", value);
        } else {
          params.delete("search");
        }
      });
    },
    [debouncedUpdate],
  );

  const toggleCategory = useCallback(
    (category: string) => {
      debouncedUpdate((params) => {
        params.set("page", "1");

        const current = params.getAll("categories");
        const exists = current.includes(category);

        params.delete("categories");

        const nextValue = exists ? current.filter((_category) => _category !== category) : [...current, category];

        nextValue.forEach((_category) => params.append("categories", _category));
      });
    },
    [debouncedUpdate],
  );

  const resetQuery = useCallback(() => {
    setSearchValue("");
    debouncedUpdate((params) => {
      params.delete("search");
      params.delete("page");
      params.delete("categories");
    });
  }, [debouncedUpdate]);

  return {
    query,
    searchValue,
    setPage,
    setSearch,
    toggleCategory,
    resetQuery,
  };
}
