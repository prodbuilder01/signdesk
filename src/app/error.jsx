"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/** Fallback for errors outside the app shell (website, login, onboarding). */
export default function RootError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main role="alert" className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">Please try again in a moment.</p>
      <Button className="mt-6" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}
