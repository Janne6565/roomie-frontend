import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { searchIkea } from "@/api/generated/ikea-catalogue/ikea-catalogue";

/** Debounced IKEA search through the backend proxy; nothing is fetched under two letters. */
export function useIkeaSearch(query: string) {
  const [debounced, setDebounced] = useState(query.trim());
  useEffect(() => {
    const id = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);
  const search = useQuery({
    queryKey: ["ikea-search", debounced],
    queryFn: ({ signal }) => searchIkea({ q: debounced }, { signal }),
    enabled: debounced.length >= 2,
    staleTime: 10 * 60_000,
  });
  return {
    query: debounced,
    products: search.data ?? [],
    loading: search.isFetching,
    failed: search.isError,
    retry: () => void search.refetch(),
  };
}
