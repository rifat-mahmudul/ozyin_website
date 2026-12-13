import Link from "next/link";

import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="font-mono text-xs font-bold tracking-widest text-brand uppercase">
          404
        </p>
        <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">Browse Products</Button>
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
