"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, MapPin, Send } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";

import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { formatDateShort, getErrorMessage } from "@/lib/utils";
import {
  applyForCareerJob,
  fetchCareerJobBySlug,
} from "@/services/support.service";

export function CareerDetailClient({ slug }: { slug: string }) {
  const toast = useToast();
  const [submitted, setSubmitted] = useState(false);

  const [formState, setFormState] = useState({
    applicantName: "",
    applicantEmail: "",
    applicantPhone: "",
    resumeUrl: "",
    portfolioUrl: "",
    expectedSalary: "",
    yearsExperience: "",
    coverLetter: "",
  });

  const jobQuery = useQuery({
    queryKey: ["store", "career-detail", slug],
    queryFn: () => fetchCareerJobBySlug(slug),
  });

  const applyMutation = useMutation({
    mutationFn: () =>
      applyForCareerJob(slug, {
        applicantName: formState.applicantName.trim(),
        applicantEmail: formState.applicantEmail.trim(),
        applicantPhone: formState.applicantPhone.trim(),
        resumeUrl: formState.resumeUrl.trim(),
        portfolioUrl: formState.portfolioUrl.trim() || undefined,
        expectedSalary: formState.expectedSalary.trim() || undefined,
        yearsExperience: formState.yearsExperience
          ? Number(formState.yearsExperience)
          : undefined,
        coverLetter: formState.coverLetter.trim() || undefined,
      }),
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Application Submitted!");
    },
    onError: (err) => {
      toast.error("Application failed", getErrorMessage(err));
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    applyMutation.mutate();
  };

  const job = jobQuery.data;

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          href="/careers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Openings
        </Link>

        {jobQuery.isLoading ? (
          <Skeleton className="h-72 rounded-3xl" />
        ) : !job ? (
          <div className="rounded-3xl border border-border bg-surface p-10 text-center text-sm text-muted-foreground">
            Role not found or closed.
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 rounded-3xl border border-border bg-surface p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="default">{job.department}</Badge>
                  <Badge variant="neutral">{job.jobType}</Badge>
                  <Badge variant="neutral">{job.workplaceType}</Badge>
                </div>
                <h1 className="mt-3 text-2xl font-bold text-foreground">
                  {job.title}
                </h1>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-brand" />
                    {job.location}
                  </span>
                  {job.salaryRange && <span>Salary: {job.salaryRange}</span>}
                  {job.deadline && (
                    <span>Deadline: {formatDateShort(job.deadline)}</span>
                  )}
                </div>
              </div>

              <div className="space-y-4 border-t border-border pt-4 text-xs leading-relaxed text-zinc-700">
                <div>
                  <h2 className="text-sm font-bold text-foreground">Summary</h2>
                  <p className="mt-1 whitespace-pre-line">{job.summary}</p>
                </div>
                {job.responsibilities && (
                  <div>
                    <h2 className="text-sm font-bold text-foreground">
                      Responsibilities
                    </h2>
                    <p className="mt-1 whitespace-pre-line">
                      {job.responsibilities}
                    </p>
                  </div>
                )}
                {job.requirements && (
                  <div>
                    <h2 className="text-sm font-bold text-foreground">
                      Requirements
                    </h2>
                    <p className="mt-1 whitespace-pre-line">
                      {job.requirements}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface p-6 lg:col-span-5">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <h2 className="mt-3 text-base font-bold text-foreground">
                    Application Received
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Our hiring team will review your profile for {job.title}.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <h2 className="text-base font-bold text-foreground">
                    Apply for This Role
                  </h2>

                  <div className="space-y-1">
                    <Label>Full Name</Label>
                    <Input
                      required
                      minLength={2}
                      value={formState.applicantName}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          applicantName: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Email</Label>
                    <Input
                      required
                      type="email"
                      value={formState.applicantEmail}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          applicantEmail: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Phone</Label>
                    <Input
                      required
                      minLength={8}
                      value={formState.applicantPhone}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          applicantPhone: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Resume / CV Link (Google Drive, PDF URL)</Label>
                    <Input
                      required
                      type="url"
                      placeholder="https://..."
                      value={formState.resumeUrl}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, resumeUrl: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label>Years Exp.</Label>
                      <Input
                        type="number"
                        min={0}
                        max={50}
                        value={formState.yearsExperience}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            yearsExperience: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Expected Salary</Label>
                      <Input
                        placeholder="e.g. 50k BDT"
                        value={formState.expectedSalary}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            expectedSalary: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Portfolio / GitHub (optional)</Label>
                    <Input
                      type="url"
                      value={formState.portfolioUrl}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          portfolioUrl: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Cover Letter (optional)</Label>
                    <Textarea
                      rows={3}
                      value={formState.coverLetter}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          coverLetter: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={applyMutation.isPending}
                  >
                    <Send className="h-4 w-4" />
                    {applyMutation.isPending
                      ? "Submitting..."
                      : "Submit Application"}
                  </Button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
