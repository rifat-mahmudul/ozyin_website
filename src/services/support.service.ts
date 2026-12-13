import { apiRequest, setSupportGuestToken } from "@/lib/api-client";
import type {
  CareerJobSummary,
  SupportConversation,
  SupportMessage,
} from "@/types/api";

export async function createSupportConversation(payload: {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  subject: string;
  message: string;
}): Promise<{ conversation: SupportConversation; guestToken: string | null }> {
  const res = await apiRequest<{
    conversation: SupportConversation;
    guestToken: string | null;
  }>("/support-chat", {
    method: "POST",
    body: payload,
    includeSupportGuestToken: true,
  });
  if (!res.data?.conversation) {
    throw new Error("Unable to start support conversation.");
  }
  if (res.data.guestToken) {
    setSupportGuestToken(res.data.guestToken);
  }
  return res.data;
}

export async function fetchMySupportConversations(): Promise<
  SupportConversation[]
> {
  const res = await apiRequest<{ items: SupportConversation[] }>(
    "/support-chat/my",
    { includeSupportGuestToken: true },
  );
  return res.data?.items ?? [];
}

export async function fetchSupportConversationDetail(
  id: string,
): Promise<SupportConversation> {
  const res = await apiRequest<{ conversation: SupportConversation }>(
    `/support-chat/my/${id}`,
    { includeSupportGuestToken: true },
  );
  if (!res.data?.conversation) {
    throw new Error("Support thread not found.");
  }
  return res.data.conversation;
}

export async function sendSupportMessage(
  id: string,
  body: string,
): Promise<SupportMessage> {
  const res = await apiRequest<{ message: SupportMessage }>(
    `/support-chat/my/${id}/messages`,
    {
      method: "POST",
      body: { body },
      includeSupportGuestToken: true,
    },
  );
  if (!res.data?.message) {
    throw new Error("Message could not be sent.");
  }
  return res.data.message;
}

export async function setSupportConversationReadState(
  id: string,
  seen: boolean,
): Promise<{ id: string; unreadForCustomer: number }> {
  const res = await apiRequest<{
    conversation: { id: string; unreadForCustomer: number };
  }>(`/support-chat/my/${id}/read`, {
    method: "PATCH",
    body: { seen },
  });
  return res.data?.conversation ?? { id, unreadForCustomer: seen ? 0 : 1 };
}

export async function fetchCareerJobs(): Promise<CareerJobSummary[]> {
  const res = await apiRequest<{ items: CareerJobSummary[] }>("/careers/jobs");
  return res.data?.items ?? [];
}

export async function fetchCareerJobBySlug(
  slug: string,
): Promise<CareerJobSummary> {
  const res = await apiRequest<{ job: CareerJobSummary }>(
    `/careers/jobs/${slug}`,
  );
  if (!res.data?.job) {
    throw new Error("Job opening not found.");
  }
  return res.data.job;
}

export async function applyForCareerJob(
  slug: string,
  payload: {
    applicantName: string;
    applicantEmail: string;
    applicantPhone: string;
    portfolioUrl?: string | null;
    resumeUrl: string;
    coverLetter?: string | null;
    expectedSalary?: string | null;
    yearsExperience?: number | null;
  },
): Promise<void> {
  await apiRequest(`/careers/jobs/${slug}/apply`, {
    method: "POST",
    body: payload,
  });
}
