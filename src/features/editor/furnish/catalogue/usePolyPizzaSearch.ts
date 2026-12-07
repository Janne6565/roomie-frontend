import { useInfiniteQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { searchPolyPizza } from "@/api/generated/poly-pizza-catalogue/poly-pizza-catalogue";

/** Debounced, paged Poly Pizza furniture search through the backend; nothing under two letters. */
export function usePolyPizzaSearch(query: string) {
  const [debounced, setDebounced] = useState(query.trim());
  useEffect(() => {
    const id = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);
  const search = useInfiniteQuery({
    queryKey: ["polypizza-search", debounced],
    queryFn: ({ pageParam, signal }) => searchPolyPizza({ q: debounced, page: pageParam }, { signal }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.hasMore ? pages.length : undefined),
    enabled: debounced.length >= 2,
    staleTime: 10 * 60_000,
  });
  const models = search.data?.pages.flatMap((p) => p.results) ?? [];
  return {
    query: debounced,
    models,
    loading: search.isFetching && !search.isFetchingNextPage,
    loadingMore: search.isFetchingNextPage,
    hasMore: search.hasNextPage,
    loadMore: () => void search.fetchNextPage(),
    /** 503: the server has no Poly Pizza key, so retrying will not help. */
    disabled: isAxiosError(search.error) && search.error.response?.status === 503,
    failed: search.isError,
    retry: () => void search.refetch(),
  };
}
