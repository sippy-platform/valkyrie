import { useCallback, useMemo } from "react";

import { type IValkyrieIcon } from "@sippy-platform/valkyrie";

interface ISeachResults {
  categories: string[];
  component: string;
  icon: IValkyrieIcon;
  slug: string;
  tags: string[];
  _score: number;
}

export default function useSearch(
  iconLibrary:
    | {
        categories: string[];
        component: string;
        icon: IValkyrieIcon;
        slug: string;
        tags: string[];
      }[]
    | undefined,
  needle: string,
) {
  // Higher is better: an exact match outranks a prefix match, which outranks a match anywhere in the string
  const scoreIcon = useCallback((value: string, query: string) => {
    const searchable = value.toString().toLowerCase().trim();

    if (searchable === query) {
      return 100;
    }

    if (searchable.startsWith(query)) {
      return 10;
    }

    // Only count if the search is included, not how often
    if (searchable.includes(query)) {
      return 1;
    }

    return 0;
  }, []);

  const result = useMemo(() => {
    if (needle === "") {
      return iconLibrary || [];
    }

    const results: ISeachResults[] = [];
    const cleanNeedle = needle.trim().toLowerCase();

    // Loop through the haystack
    (iconLibrary || []).map((icon) => {
      let matchScore = 0;

      if (icon.slug) {
        // Do a 1:1 comparison between all searchable items
        matchScore += scoreIcon(icon.slug, cleanNeedle);
        matchScore += scoreIcon(icon.slug.replaceAll("-", " "), cleanNeedle);
      }

      icon.tags.map((tag) => {
        matchScore += scoreIcon(tag, cleanNeedle);
      });

      // If we have a score, set it
      if (matchScore) {
        results.push({ ...icon, _score: matchScore });
      }
    });

    // Best match first; equal scores keep a stable, alphabetical order
    return results.sort((a, b) => b._score - a._score || a.slug.localeCompare(b.slug));
  }, [iconLibrary, needle, scoreIcon]);

  return { result, needle };
}
