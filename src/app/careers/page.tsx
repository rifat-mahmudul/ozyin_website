"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Briefcase, MapPin, Sparkles } from "lucide-react";
import Link from "next/link";

import { RevealOnScroll } from "@/components/shared/reveal-on-scroll";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateShort } from "@/lib/utils";
import { fetchCareerJobs } from "@/services/support.service";

export default function CareersPage() {
  const jobsQuery = useQuery({
    queryKey: ["store", "careers"],
    queryFn: fetchCareerJobs,
  });

  const jobs = jobsQuery.data ?? [];

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Black + Brand Gradient Cover */}
        <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b0d13] via-[#1c110c] to-[#9e2b00] p-8 text-white shadow-[0_24px_60px_-20px_rgba(11,13,19,0.55)] sm:p-12">
          <div
            aria-hidden="true"
            className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-10 h-72 w-72 rounded-full bg-brand/30 blur-3xl"
          />

          <div className="relative grid items-end gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/20 px-3.5 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-brand" />
                Careers at OZYIN
              </span>
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Build the future of tech commerce in Bangladesh.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                Join our Dhaka team across engineering, fulfillment operations, merchandising, and customer care—helping people buy genuine tech with confidence.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              {[
                { label: "Location", value: "Dhaka, BD" },
                { label: "Open Roles", value: jobsQuery.isLoading ? "..." : `${jobs.length} Active` },
                { label: "Culture", value: "Fast & Builder-Led" },
                { label: "Hiring", value: "Direct Review" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/15 bg-black/25 p-4 backdrop-blur-xs"
                >
                  <p className="text-[11px] font-semibold tracking-wider text-brand uppercase">
                    {stat.label}
                  </p>
                  <p className="font-display mt-1 text-lg font-bold text-white sm:text-xl">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {jobsQuery.isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6"
              >
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-6 w-3/4 rounded" />
                  <Skeleton className="h-4 w-full rounded" />
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <Skeleton className="h-4 w-32 rounded" />
                  <Skeleton className="h-9 w-28 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface py-16 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-zinc-300" />
            <h2 className="font-display mt-3 text-base font-bold text-foreground">
              No open roles right now
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Check back soon for new engineering, fulfillment, and support openings.
            </p>
          </div>
        ) : (
          <RevealOnScroll>
            <div className="grid gap-4 md:grid-cols-2">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default">{job.department}</Badge>
                      <Badge variant="neutral">{job.jobType}</Badge>
                      <Badge variant="neutral">{job.workplaceType}</Badge>
                    </div>

                    <h2 className="font-display mt-3 text-lg font-bold text-foreground">
                      {job.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground sm:text-sm">
                      {job.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-brand" />
                        {job.location}
                      </span>
                      {job.deadline && (
                        <span>Apply by {formatDateShort(job.deadline)}</span>
                      )}
                    </div>

                    <Link href={`/careers/${encodeURIComponent(job.slug)}`}>
                      <Button size="sm">
                        View &amp; Apply
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        )}
      </div>
    </StorefrontShell>
  );
}
