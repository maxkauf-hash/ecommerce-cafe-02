import { QueryClient, defaultShouldDehydrateQuery, dehydrate } from '@tanstack/react-query';

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: 5 * 60 * 1000,
        retry: 0,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
      },
    },
  });
}

export function dehydrateQueryClient(queryClient: QueryClient) {
  return dehydrate(queryClient, {
    shouldDehydrateQuery: (query) =>
      defaultShouldDehydrateQuery(query) || query.state.status === 'pending',
  });
}
