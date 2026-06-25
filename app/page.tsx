import Link from "next/link";
import { ClipboardCheck, History, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Driver Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, Driver. Ensure your vehicle is roadworthy before departure.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/inspections/new"
          className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/50"
        >
          <div className="flex items-center space-x-4">
            <div className="rounded-full bg-primary/10 p-3 group-hover:bg-primary/20 transition-colors">
              <ClipboardCheck className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold leading-none tracking-tight">New Walk-Around Check</h3>
              <p className="text-sm text-muted-foreground">Start a new daily inspection</p>
            </div>
            <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight className="h-5 w-5 text-primary" />
            </div>
          </div>
        </Link>

        <Link
          href="/inspections"
          className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/50"
        >
          <div className="flex items-center space-x-4">
            <div className="rounded-full bg-muted p-3 group-hover:bg-muted/80 transition-colors">
              <History className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold leading-none tracking-tight">Past Checks</h3>
              <p className="text-sm text-muted-foreground">View your inspection history</p>
            </div>
            <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </div>
          </div>
        </Link>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Recent Inspections</h2>
        <div className="rounded-xl border border-border bg-card">
          {/* Placeholder for recent inspections */}
          <div className="p-6 text-center text-sm text-muted-foreground">
            No recent inspections found. Complete a check to see it here.
          </div>
        </div>
      </div>
    </div>
  );
}
