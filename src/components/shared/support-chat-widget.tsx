"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  EyeOff,
  Lock,
  MessageCircle,
  MessageSquare,
  Plus,
  Send,
  X,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export function SupportChatWidget() {
  const {
    user,
    isAuthenticated,
    supportOpen,
    openSupport,
    closeSupport,
    openAuthModal,
  } = useStore();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [view, setView] = useState<"LIST" | "NEW" | "THREAD">("LIST");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const [formState, setFormState] = useState({
    customerName: null as string | null,
    customerEmail: null as string | null,
    customerPhone: null as string | null,
    subject: "",
    message: "",
  });

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const threadsQuery = useQuery({
    queryKey: ["support-chat", "my"],
    queryFn: fetchMySupportConversations,
    enabled: supportOpen && isAuthenticated,
    refetchInterval: supportOpen && isAuthenticated ? 8000 : false,
  });

  const detailQuery = useQuery({
    queryKey: ["support-chat", "detail", selectedId],
    queryFn: () => fetchSupportConversationDetail(selectedId!),
    enabled:
      supportOpen && isAuthenticated && view === "THREAD" && Boolean(selectedId),
    refetchInterval:
      supportOpen && isAuthenticated && view === "THREAD" ? 5000 : false,
  });

  const resolvedName = formState.customerName ?? user?.name ?? "";
  const resolvedEmail = formState.customerEmail ?? user?.email ?? "";
  const resolvedPhone = formState.customerPhone ?? user?.phone ?? "";

  const createMutation = useMutation({
    mutationFn: createSupportConversation,
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["support-chat"] });
      setSelectedId(data.conversation.id);
      setView("THREAD");
      setFormState((prev) => ({ ...prev, subject: "", message: "" }));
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
        queryKey: ["support-chat", "detail", selectedId],
      });
      void queryClient.invalidateQueries({ queryKey: ["support-chat", "my"] });
    },
    onError: (err) => {
      toast.error("Could not send reply", getErrorMessage(err));
    },
  });

  const toggleReadMutation = useMutation({
    mutationFn: ({ id, seen }: { id: string; seen: boolean }) =>
      setSupportConversationReadState(id, seen),
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({ queryKey: ["support-chat", "my"] });
      if (!vars.seen) {
        setSelectedId(null);
        setView("LIST");
        toast.info("Marked as unseen");
      }
    },
    onError: (err) => {
      toast.error("Could not update status", getErrorMessage(err));
    },
  });

  if (!isClient) return null;

  const threads = isAuthenticated ? (threadsQuery.data ?? []) : [];
  const totalUnread = threads.reduce(
    (sum, t) => sum + (t.unreadForCustomer ?? 0),
    0,
  );

  const handleStartTicket = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      customerName: resolvedName.trim(),
      customerEmail: resolvedEmail.trim(),
      customerPhone: resolvedPhone.trim() || undefined,
      subject: formState.subject.trim(),
      message: formState.message.trim(),
    });
  };

  const handleSendReply = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedId || !replyText.trim()) return;
    replyMutation.mutate({ id: selectedId, body: replyText.trim() });
  };

  return createPortal(
    <>
      {/* Floating Animated Primary Chat Icon Launcher */}
      {!supportOpen && (
        <div className="fixed right-5 bottom-5 z-40 sm:right-6 sm:bottom-6 print:hidden">
          <span
            aria-hidden="true"
            className="animate-support-ring pointer-events-none absolute -inset-1 rounded-full bg-brand/35"
          />
          <button
            type="button"
            onClick={openSupport}
            aria-label="Open Live Support Chat"
            title="Live Support"
            className="animate-float-slow group relative flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-brand via-brand to-[#ff722e] text-white shadow-[0_14px_34px_-6px_rgba(250,81,0,0.65)] transition-all duration-300 hover:scale-110 hover:shadow-[0_18px_40px_-6px_rgba(250,81,0,0.8)] active:scale-95 cursor-pointer"
          >
            <MessageCircle className="h-6 w-6 fill-white/15 stroke-[2.2] transition-transform duration-300 group-hover:scale-105" />
            {totalUnread > 0 ? (
              <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-surface bg-carbon px-1 font-mono text-[10px] font-bold text-white shadow-sm">
                {totalUnread}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="absolute right-1 bottom-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-400"
              />
            )}
          </button>
        </div>
      )}

      {/* Popover Chat Console */}
      {supportOpen && (
        <div className="animate-modal-pop fixed right-4 bottom-4 z-50 flex h-[520px] max-h-[calc(100dvh-2rem)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_64px_-12px_rgba(12,14,20,0.45)] sm:right-6 sm:bottom-6">
          <div className="flex items-center justify-between bg-carbon px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              {isAuthenticated && view !== "LIST" && (
                <button
                  type="button"
                  onClick={() => setView("LIST")}
                  aria-label="Back to messages"
                  className="rounded-lg p-1 text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              )}
              <div>
                <p className="text-xs font-bold tracking-tight">
                  OZYIN Support Desk
                </p>
                <p className="text-[10px] text-zinc-400">
                  Order help &amp; product questions
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/support"
                onClick={closeSupport}
                className="rounded px-2 py-0.5 text-[10px] font-semibold text-zinc-300 hover:bg-white/10 hover:text-white"
              >
                Full View
              </Link>
              <button
                type="button"
                onClick={closeSupport}
                aria-label="Close support chat"
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!isAuthenticated ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-foreground">
                Sign in to Chat with Support
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
                Please sign in to your OZYIN account to message our support team and track your conversation history.
              </p>
              <div className="mt-5 flex w-full flex-col gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    closeSupport();
                    openAuthModal("LOGIN");
                  }}
                >
                  Sign In
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    closeSupport();
                    openAuthModal("REGISTER");
                  }}
                >
                  Create Account
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4">
                {view === "LIST" && (
                  <div className="space-y-3">
                    <Button
                      type="button"
                      size="sm"
                      className="w-full"
                      onClick={() => setView("NEW")}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Start New Conversation
                    </Button>

                    {threadsQuery.isLoading ? (
                      <p className="py-8 text-center text-xs text-muted-foreground">
                        Loading your messages...
                      </p>
                    ) : threads.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border p-6 text-center">
                        <MessageSquare className="mx-auto h-7 w-7 text-zinc-300" />
                        <p className="mt-2 text-xs font-semibold text-foreground">
                          No messages yet
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Start a conversation anytime for order or product help.
                        </p>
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
                                setSelectedId(t.id);
                                setView("THREAD");
                              }}
                              className={cn(
                                "w-full rounded-xl border p-3 text-left transition-colors hover:border-brand/50 hover:bg-surface cursor-pointer",
                                hasUnread
                                  ? "border-brand/50 bg-brand-soft/45"
                                  : "border-border bg-surface-subtle",
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="truncate text-xs font-semibold text-foreground">
                                  {t.subject}
                                </p>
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
                                  <Badge
                                    variant={
                                      t.status === "RESOLVED" ||
                                      t.status === "CLOSED"
                                        ? "success"
                                        : "default"
                                    }
                                    className="text-[10px]"
                                  >
                                    {t.status}
                                  </Badge>
                                </div>
                              </div>
                              <p className="mt-1 text-[11px] text-muted-foreground">
                                Updated {formatDateTime(t.updatedAt)}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {view === "NEW" && (
                  <form onSubmit={handleStartTicket} className="space-y-3">
                    <Input
                      required
                      minLength={2}
                      placeholder="Your full name"
                      value={resolvedName}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          customerName: e.target.value,
                        }))
                      }
                    />
                    <Input
                      required
                      type="email"
                      placeholder="Email address"
                      value={resolvedEmail}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          customerEmail: e.target.value,
                        }))
                      }
                    />
                    <Input
                      placeholder="Phone (e.g. 017XXXXXXXX)"
                      value={resolvedPhone}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          customerPhone: e.target.value,
                        }))
                      }
                    />
                    <Input
                      required
                      minLength={3}
                      placeholder="Subject (e.g. Delivery update)"
                      value={formState.subject}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          subject: e.target.value,
                        }))
                      }
                    />
                    <Textarea
                      required
                      rows={4}
                      placeholder="How can we help you today?"
                      value={formState.message}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          message: e.target.value,
                        }))
                      }
                    />
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={createMutation.isPending}
                    >
                      {createMutation.isPending
                        ? "Sending..."
                        : "Send Message"}
                    </Button>
                  </form>
                )}

                {view === "THREAD" && (
                  <div className="space-y-3">
                    {detailQuery.isLoading ? (
                      <p className="py-8 text-center text-xs text-muted-foreground">
                        Loading messages...
                      </p>
                    ) : detailQuery.data ? (
                      <>
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-subtle p-2.5">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-foreground">
                              {detailQuery.data.subject}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Status: {detailQuery.data.status}
                            </p>
                          </div>
                          {(detailQuery.data.messages ?? []).some(
                            (m) =>
                              (m.senderRole ?? m.senderType) === "STAFF",
                          ) && (
                            <button
                              type="button"
                              disabled={toggleReadMutation.isPending}
                              onClick={() =>
                                toggleReadMutation.mutate({
                                  id: detailQuery.data!.id,
                                  seen: false,
                                })
                              }
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-surface px-2 py-1 text-[10px] font-semibold text-muted-foreground transition-colors hover:border-brand/40 hover:text-brand cursor-pointer"
                            >
                              <EyeOff className="h-3 w-3" />
                              Mark Unseen
                            </button>
                          )}
                        </div>
                        <div className="space-y-2">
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
                                    "max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed",
                                    isMe
                                      ? "bg-carbon text-white"
                                      : "border border-border bg-surface-subtle text-foreground",
                                  )}
                                >
                                  {msg.body}
                                </div>
                                <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-muted-foreground">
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
                      </>
                    ) : (
                      <p className="text-xs text-red-600">
                        Unable to load conversation.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {view === "THREAD" &&
                detailQuery.data &&
                detailQuery.data.status !== "CLOSED" && (
                  <form
                    onSubmit={handleSendReply}
                    className="flex gap-2 border-t border-border p-3"
                  >
                    <Input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply..."
                      className="h-9 flex-1 text-xs"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      disabled={!replyText.trim() || replyMutation.isPending}
                      aria-label="Send reply"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                )}
            </>
          )}
        </div>
      )}
    </>,
    document.body,
  );
}
