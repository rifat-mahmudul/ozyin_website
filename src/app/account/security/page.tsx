"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Laptop, LogOut, ShieldCheck, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { AccountShell } from "@/features/account/account-shell";
import { formatDateTime, getErrorMessage } from "@/lib/utils";
import {
  changePasswordRequest,
  fetchAuthSessions,
  logoutAllRequest,
  revokeAuthSession,
} from "@/services/auth.service";

export default function AccountSecurityPage() {
  const { isAuthenticated } = useStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const sessionsQuery = useQuery({
    queryKey: ["account", "sessions"],
    queryFn: fetchAuthSessions,
    enabled: isAuthenticated,
  });

  const passMutation = useMutation({
    mutationFn: changePasswordRequest,
    onSuccess: (msg) => {
      toast.success("Password Updated", msg);
      queryClient.setQueryData(["auth", "me"], null);
      queryClient.removeQueries({ queryKey: ["account"] });
      queryClient.removeQueries({ queryKey: ["support-chat"] });
      void queryClient.invalidateQueries({ queryKey: ["store", "cart"] });
      router.push("/login");
    },
    onError: (err) => {
      toast.error("Password update failed", getErrorMessage(err));
    },
  });

  const revokeMutation = useMutation({
    mutationFn: revokeAuthSession,
    onSuccess: (res) => {
      if (res.isCurrentRevoked) {
        queryClient.setQueryData(["auth", "me"], null);
        queryClient.removeQueries({ queryKey: ["account"] });
        queryClient.removeQueries({ queryKey: ["support-chat"] });
        void queryClient.invalidateQueries({ queryKey: ["store", "cart"] });
        router.push("/login");
        return;
      }
      toast.info("Session revoked");
      void queryClient.invalidateQueries({ queryKey: ["account", "sessions"] });
    },
    onError: (err) => {
      toast.error("Revoke failed", getErrorMessage(err));
    },
  });

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    passMutation.mutate({ currentPassword, newPassword });
  };

  const handleLogoutAll = async () => {
    await logoutAllRequest();
    queryClient.setQueryData(["auth", "me"], null);
    queryClient.removeQueries({ queryKey: ["account"] });
    queryClient.removeQueries({ queryKey: ["support-chat"] });
    void queryClient.invalidateQueries({ queryKey: ["store", "cart"] });
    toast.info("Signed out from all devices");
    router.push("/login");
  };

  return (
    <AccountShell>
      <div className="space-y-6">
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
          <div className="flex items-center gap-2 border-b border-border pb-4">
            <KeyRound className="h-4 w-4 text-brand" />
            <h1 className="text-lg font-bold text-foreground">
              Change Password
            </h1>
          </div>

          <form
            onSubmit={handlePasswordSubmit}
            className="mt-5 grid max-w-md gap-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="cur-pw">Current Password</Label>
              <Input
                id="cur-pw"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new-pw">New Password (min 8 chars)</Label>
              <Input
                id="new-pw"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <Button type="submit" disabled={passMutation.isPending}>
              {passMutation.isPending ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <h2 className="text-lg font-bold text-foreground">
                Active Device Sessions
              </h2>
            </div>

            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => void handleLogoutAll()}
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out All Devices
            </Button>
          </div>

          <div className="mt-4 space-y-3">
            {(sessionsQuery.data ?? []).map((sess) => (
              <div
                key={sess.familyId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle p-4 text-xs"
              >
                <div className="flex items-start gap-3">
                  <Laptop className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">
                        {sess.userAgent?.slice(0, 56) || "Web Browser"}
                      </span>
                      {sess.isCurrent && (
                        <Badge variant="success" className="text-[10px]">
                          Current Session
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      IP: {sess.ipAddress ?? "Unknown"} • Last active{" "}
                      {formatDateTime(sess.lastActiveAt)}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => revokeMutation.mutate(sess.familyId)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  Revoke
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AccountShell>
  );
}
