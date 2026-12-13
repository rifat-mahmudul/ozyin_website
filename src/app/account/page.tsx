"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Package,
  Save,
  User,
} from "lucide-react";
import Link from "next/link";
import { ChangeEvent, FormEvent, useRef, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { AccountShell } from "@/features/account/account-shell";
import {
  formatDateShort,
  getErrorMessage,
  normalizeBdPhoneInput,
} from "@/lib/utils";
import { fetchAddresses, fetchMyOrders } from "@/services/account.service";
import {
  updateProfileRequest,
  uploadAvatarRequest,
} from "@/services/auth.service";

export default function AccountProfilePage() {
  const { user, isAuthenticated } = useStore();
  const queryClient = useQueryClient();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [avatarDraft, setAvatarDraft] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const name = nameDraft ?? user?.name ?? "";
  const phone = phoneDraft ?? user?.phone ?? "";
  const avatar = avatarDraft ?? user?.avatar ?? "";

  const addressesQuery = useQuery({
    queryKey: ["account", "addresses"],
    queryFn: fetchAddresses,
    enabled: isAuthenticated,
  });

  const ordersQuery = useQuery({
    queryKey: ["account", "orders-summary"],
    queryFn: () => fetchMyOrders({ page: 1, limit: 3 }),
    enabled: isAuthenticated,
  });

  const updateMutation = useMutation({
    mutationFn: updateProfileRequest,
    onSuccess: (updated) => {
      setNameDraft(null);
      setPhoneDraft(null);
      setAvatarDraft(null);
      queryClient.setQueryData(["auth", "me"], updated);
      toast.success("Profile saved", "Your personal information is up to date.");
    },
    onError: (err) => {
      toast.error("Could not save profile", getErrorMessage(err));
    },
  });

  const handleAvatarFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const uploaded = await uploadAvatarRequest(file);
      setAvatarDraft(uploaded.url);
      await updateMutation.mutateAsync({ avatar: uploaded.url });
    } catch (err) {
      toast.error("Photo upload failed", getErrorMessage(err));
    } finally {
      setUploadingAvatar(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = normalizeBdPhoneInput(phone.trim());
    if (!cleanedPhone) {
      toast.error(
        "Mobile number required",
        "Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).",
      );
      return;
    }
    updateMutation.mutate({
      name: name.trim(),
      phone: cleanedPhone,
      ...(avatarDraft ? { avatar: avatarDraft } : {}),
    });
  };

  const addresses = addressesQuery.data ?? [];
  const defaultAddress =
    addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  const recentOrders = ordersQuery.data?.orders ?? [];

  return (
    <AccountShell>
      <div className="space-y-6">
        {/* Profile Details Card */}
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <User className="h-5 w-5 text-brand" />
              <div>
                <h1 className="text-lg font-bold text-foreground">
                  Personal Information
                </h1>
                <p className="text-xs text-muted-foreground">
                  Update your name, contact number, and profile photo anytime.
                </p>
              </div>
            </div>
            {user?.emailVerifiedAt && (
              <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified Account
              </Badge>
            )}
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface-subtle p-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface text-base font-bold text-foreground">
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatar}
                    alt={name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  name.slice(0, 2).toUpperCase() || "OZ"
                )}
              </div>
              <div className="space-y-1.5">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => void handleAvatarFile(e)}
                  className="hidden"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={uploadingAvatar}
                  onClick={() => fileRef.current?.click()}
                  className="bg-surface"
                >
                  {uploadingAvatar ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Uploading Photo...
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-3.5 w-3.5" />
                      Change Profile Photo
                    </>
                  )}
                </Button>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, or WebP image (max 5 MB)
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prof-name">Your Full Name</Label>
                <Input
                  id="prof-name"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setNameDraft(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-phone">Mobile Number (Bangladesh) *</Label>
                <Input
                  id="prof-phone"
                  type="tel"
                  required
                  placeholder="017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhoneDraft(e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground">
                  Delivery riders contact this number when your parcel arrives.
                </p>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prof-email">Email Address</Label>
                <Input
                  id="prof-email"
                  disabled
                  value={user?.email ?? ""}
                  className="bg-surface-subtle text-muted-foreground"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <span className="text-xs text-muted-foreground">
                Joined OZYIN on {formatDateShort(user?.createdAt)}
              </span>
              <Button type="submit" disabled={updateMutation.isPending}>
                <Save className="h-4 w-4" />
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>

        {/* Helpful Quick Cards: Delivery Address + Recent Orders */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
                  <MapPin className="h-4 w-4 text-brand" />
                  Delivery Address
                </h2>
                <span className="text-xs font-semibold text-muted-foreground">
                  {addresses.length} saved
                </span>
              </div>

              {defaultAddress ? (
                <div className="mt-4 rounded-2xl border border-border bg-surface-subtle p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-foreground">
                      {defaultAddress.fullName}
                    </span>
                    <Badge variant="default" className="text-[10px]">
                      Primary
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-muted-foreground">
                    {defaultAddress.street}
                    {defaultAddress.area ? `, ${defaultAddress.area}` : ""},{" "}
                    {defaultAddress.district}, {defaultAddress.division}
                  </p>
                  <p className="mt-1 font-mono text-foreground">
                    {defaultAddress.phone}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-xs text-muted-foreground">
                  No delivery address saved yet. Add your address now for faster checkout.
                </p>
              )}
            </div>

            <Link href="/account/addresses" className="mt-5 block">
              <Button variant="outline" className="w-full justify-between">
                {defaultAddress
                  ? "Update or Add New Address"
                  : "Add Delivery Address"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
                  <Package className="h-4 w-4 text-brand" />
                  Recent Orders
                </h2>
                <span className="text-xs font-semibold text-muted-foreground">
                  {ordersQuery.data?.meta.total ?? recentOrders.length} total
                </span>
              </div>

              {recentOrders.length > 0 ? (
                <div className="mt-4 space-y-2">
                  {recentOrders.slice(0, 2).map((ord) => (
                    <Link
                      key={ord.id}
                      href={`/account/orders/${encodeURIComponent(ord.orderNumber)}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-xs hover:border-brand/40"
                    >
                      <span className="font-mono font-bold text-foreground">
                        {ord.orderNumber}
                      </span>
                      <Badge variant="neutral" className="text-[10px]">
                        {ord.status}
                      </Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-xs text-muted-foreground">
                  You haven&apos;t placed an order yet. Start exploring our products!
                </p>
              )}
            </div>

            <Link href="/account/orders" className="mt-5 block">
              <Button variant="outline" className="w-full justify-between">
                View All Orders
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </AccountShell>
  );
}
