"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  CheckCheck,
  EyeOff,
  Headphones,
  Lock,
  MessageSquare,
  Plus,
  Send,
} from "lucide-react";
import { FormEvent, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { cn, formatDateTime, getErrorMessage } from "@/lib/utils";
import {
  createSupportConversation,
  fetchMySupportConversations,
  fetchSupportConversationDetail,
  sendSupportMessage,
  setSupportConversationReadState,
} from "@/services/support.service";

export default function SupportCenterPage() {
  const { user, isAuthenticated, isAuthLoading, openAuthModal } = useStore();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [clearedSelection, setClearedSelection] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [formState, setFormState] = useState({
    customerName: null as string | null,
    customerEmail: null as string | null,
    customerPhone: null as string | null,
    subject: "",
    message: "",
  });

  const resolvedCustomerName = formState.customerName ?? user?.name ?? "";
  const resolvedCustomerEmail = formState.customerEmail ?? user?.email ?? "";
  const resolvedCustomerPhone = formState.customerPhone ?? user?.phone ?? "";

  const threadsQuery = useQuery({
    queryKey: ["support-chat", "my"],
    queryFn: fetchMySupportConversations,
    enabled: isAuthenticated,
    refetchInterval: isAuthenticated ? 8000 : false,
  });

  const threads = isAuthenticated ? (threadsQuery.data ?? []) : [];
  const activeId = clearedSelection
    ? null
    : (selectedId ?? threads[0]?.id ?? null);

  const detailQuery = useQuery({
    queryKey: ["support-chat", "detail", activeId],
    queryFn: () => fetchSupportConversationDetail(activeId!),
    enabled: isAuthenticated && Boolean(activeId),
    refetchInterval: isAuthenticated && Boolean(activeId) ? 5000 : false,
  });

  const createMutation = useMutation({
    mutationFn: createSupportConversation,
    onSuccess: (data) => {
      setNewOpen(false);
      setSelectedId(data.conversation.id);
      setFormState((prev) => ({ ...prev, subject: "", message: "" }));
      void queryClient.invalidateQueries({ queryKey: ["support-chat"] });
      toast.success("Support message sent");
    },
    onError: (err) => {
      toast.error("Could not send message", getErrorMessage(err));
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) =>
      sendSupportMessage(id, body),
    onSuccess: () => {
      setReplyText("");
      void queryClient.invalidateQueries({
        queryKey: ["support-chat", "detail", activeId],
      });
      void queryClient.invalidateQueries({ queryKey: ["support-chat", "my"] });
    },
    onError: (err) => {
      toast.error("Reply failed", getErrorMessage(err));
    },
  });

  const toggleReadMutation = useMutation({
    mutationFn: ({ id, seen }: { id: string; seen: boolean }) =>
      setSupportConversationReadState(id, seen),
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({ queryKey: ["support-chat", "my"] });
      if (!vars.seen) {
        setSelectedId(null);
        setClearedSelection(true);
        toast.info("Marked as unseen");
      }
    },
    onError: (err) =>
      toast.error("Could not update status", getErrorMessage(err)),
  });

  const handleStart = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      customerName: resolvedCustomerName.trim(),
      customerEmail: resolvedCustomerEmail.trim(),
      customerPhone: resolvedCustomerPhone.trim() || undefined,
      subject: formState.subject.trim(),
      message: formState.message.trim(),
    });
  };

  const handleReply = (e: FormEvent) => {
    e.preventDefault();
    if (!activeId || !replyText.trim()) return;
    replyMutation.mutate({ id: activeId, body: replyText.trim() });
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-surface p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Customer Support Desk
              </h1>
              <p className="text-xs text-muted-foreground">
                Direct chat with the OZYIN customer care team.
              </p>
            </div>
          </div>

          {isAuthenticated && (
            <Button type="button" onClick={() => setNewOpen(true)}>
              <Plus className="h-4 w-4" />
              New Message
            </Button>
          )}
        </div>

        {isAuthLoading ? (
          <Skeleton className="h-96 rounded-3xl" />
        ) : !isAuthenticated ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-surface p-10 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-foreground">
              Sign in required for Support Chat
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Sign in or create a free OZYIN account to message our support specialists and keep track of your conversations.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button type="button" onClick={() => openAuthModal("LOGIN")}>
                Sign In to Chat
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => openAuthModal("REGISTER")}
              >
                Create Account
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid min-h-[480px] gap-6 lg:grid-cols-12">
            <aside className="rounded-3xl border border-border bg-surface p-4 lg:col-span-4">
              <h2 className="mb-3 px-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Your Conversations ({threads.length})
              </h2>
              {threadsQuery.isLoading ? (
                <Skeleton className="h-48 rounded-2xl" />
              ) : threads.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                  No conversations yet. Click &ldquo;New Message&rdquo; to start chatting.
                </div>
              ) : (
                <div className="space-y-2">
                  {threads.map((t) => {
                    const hasUnread = (t.unreadForCustomer ?? 0) > 0;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setClearedSelection(false);
                          setSelectedId(t.id);
                        }}
                        className={cn(
                          "w-full rounded-2xl border p-3.5 text-left transition-colors cursor-pointer",
                          activeId === t.id
                            ? "border-brand bg-brand-soft/60"
                            : hasUnread
                              ? "border-brand/45 bg-brand-soft/35 hover:bg-surface"
                              : "border-border bg-surface-subtle hover:bg-surface",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-bold text-foreground">
                            {t.subject}
                          </span>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {hasUnread ? (
                              <span className="rounded-full bg-brand px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                Unseen ({t.unreadForCustomer})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600">
                                <CheckCheck className="h-3 w-3" />
                                Seen
                              </span>
                            )}
                            <Badge variant="neutral" className="text-[10px]">
                              {t.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {formatDateTime(t.updatedAt)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </aside>

            <section className="flex flex-col justify-between rounded-3xl border border-border bg-surface lg:col-span-8">
              {!activeId ? (
                <div className="flex h-full flex-col items-center justify-center p-12 text-center">
                  <MessageSquare className="h-10 w-10 text-zinc-300" />
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    Select or start a conversation
                  </p>
                </div>
              ) : detailQuery.isLoading ? (
                <div className="p-6">
                  <Skeleton className="h-72 rounded-2xl" />
                </div>
              ) : detailQuery.data ? (
                <>
                  <div className="border-b border-border px-6 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-foreground">
                        {detailQuery.data.subject}
                      </h2>
                      <div className="flex items-center gap-2">
                        {(detailQuery.data.messages ?? []).some(
                          (m) => (m.senderRole ?? m.senderType) === "STAFF",
                        ) && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={toggleReadMutation.isPending}
                            onClick={() =>
                              toggleReadMutation.mutate({
                                id: detailQuery.data!.id,
                                seen: false,
                              })
                            }
                            className="h-7 gap-1 text-[11px]"
                          >
                            <EyeOff className="h-3 w-3" />
                            Mark Unseen
                          </Button>
                        )}
                        <Badge variant="default">{detailQuery.data.status}</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto p-6">
                    {(detailQuery.data.messages ?? []).map((msg) => {
                      const isMe =
                        (msg.senderRole ?? msg.senderType) === "CUSTOMER";
                      return (
                        <div
                          key={msg.id}
                          className={cn(
                            "flex flex-col",
                            isMe ? "items-end" : "items-start",
                          )}
                        >
                          <div
                            className={cn(
                              "max-w-[75%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed",
                              isMe
                                ? "bg-carbon text-white"
                                : "border border-border bg-surface-subtle text-foreground",
                            )}
                          >
                            {msg.body}
                          </div>
                          <span className="mt-1 inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
                            <span>
                              {isMe ? "You" : "OZYIN Support"} •{" "}
                              {formatDateTime(msg.createdAt)}
                            </span>
                            {isMe &&
                              (msg.seenAt ? (
                                <span
                                  className="inline-flex items-center gap-0.5 font-semibold text-emerald-600"
                                  title={`Seen ${formatDateTime(msg.seenAt)}`}
                                >
                                  <CheckCheck className="h-3 w-3" />
                                  Seen
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-zinc-400">
                                  <Check className="h-3 w-3" />
                                  Unseen
                                </span>
                              ))}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {detailQuery.data.status !== "CLOSED" && (
                    <form
                      onSubmit={handleReply}
                      className="flex gap-2 border-t border-border p-4"
                    >
                      <Input
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write a reply..."
                        className="flex-1"
                      />
                      <Button
                        type="submit"
                        disabled={!replyText.trim() || replyMutation.isPending}
                      >
                        <Send className="h-4 w-4" />
                        Send
                      </Button>
                    </form>
                  )}
                </>
              ) : null}
            </section>
          </div>
        )}
      </div>

      <Dialog
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Start Support Conversation"
      >
        <form onSubmit={handleStart} className="space-y-3">
          <div className="space-y-1">
            <Label>Your Name</Label>
            <Input
              required
              minLength={2}
              value={resolvedCustomerName}
              onChange={(e) =>
                setFormState((s) => ({ ...s, customerName: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input
              required
              type="email"
              value={resolvedCustomerEmail}
              onChange={(e) =>
                setFormState((s) => ({ ...s, customerEmail: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Mobile Number *</Label>
            <Input
              type="tel"
              required
              placeholder="017XXXXXXXX"
              value={resolvedCustomerPhone}
              onChange={(e) =>
                setFormState((s) => ({ ...s, customerPhone: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Subject</Label>
            <Input
              required
              minLength={3}
              value={formState.subject}
              onChange={(e) =>
                setFormState((s) => ({ ...s, subject: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Message</Label>
            <Textarea
              required
              rows={4}
              value={formState.message}
              onChange={(e) =>
                setFormState((s) => ({ ...s, message: e.target.value }))
              }
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </Dialog>
    </StorefrontShell>
  );
}
