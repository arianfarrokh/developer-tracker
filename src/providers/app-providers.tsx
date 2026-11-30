"use client";

import { ApolloWrapper } from "@/apollo-wrapper";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AlertProvider } from "@/providers/alert-provider";
import { QueryProvider } from "@/providers/query-provider";

type AppProvidersProps = {
  children: React.ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ApolloWrapper>
      <QueryProvider>
        <AlertProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </AlertProvider>
      </QueryProvider>
    </ApolloWrapper>
  );
}
