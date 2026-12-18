import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <SearchX className="size-6" aria-hidden />
      </div>
      <h1 className="mt-4 text-xl font-semibold">We couldn&apos;t find that page</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        The link may be old, or the quote or invoice may have been deleted.
      </p>
      <div className="mt-6 flex gap-2">
        <Button asChild>
          <Link href="/app">Go to dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Home page</Link>
        </Button>
      </div>
    </main>
  );
}
