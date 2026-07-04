import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

/** All context providers in one place; the router mounts inside these. */
const Providers = ({ children }: { children: React.ReactNode }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};

export { Providers };
