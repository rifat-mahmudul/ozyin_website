"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Pencil, Save, Star, Trash2, X } from "lucide-react";
import { FormEvent, useRef, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { AccountShell } from "@/features/account/account-shell";
import {
  BD_DIVISIONS,
  cn,
  getErrorMessage,
  normalizeBdPhoneInput,
} from "@/lib/utils";
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
  updateAddress,
} from "@/services/account.service";
import type { AddressType, CustomerAddress } from "@/types/api";

export default function AccountAddressesPage() {
  const { user, isAuthenticated } = useStore();
  const queryClient = useQueryClient();
  const toast = useToast();
  const formCardRef = useRef<HTMLDivElement>(null);

  const [editing, setEditing] = useState<CustomerAddress | null>(null);
  const [fullName, setFullName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("Dhaka");
  const [upazila, setUpazila] = useState("");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [addressType, setAddressType] = useState<AddressType>("HOME");
  const [isDefault, setIsDefault] = useState(false);

  const resolvedName = fullName ?? user?.name ?? "";
  const resolvedPhone = phone ?? user?.phone ?? "";

  const addrQuery = useQuery({
    queryKey: ["account", "addresses"],
    queryFn: fetchAddresses,
    enabled: isAuthenticated,
  });

  const resetForm = () => {
    setEditing(null);
    setFullName(null);
    setPhone(null);
    setDivision("Dhaka");
    setDistrict("Dhaka");
    setUpazila("");
    setArea("");
    setStreet("");
    setPostalCode("");
    setAddressType("HOME");
    setIsDefault(false);
  };

  const startEdit = (a: CustomerAddress) => {
    setEditing(a);
    setFullName(a.fullName);
    setPhone(a.phone);
    setDivision(a.division);
    setDistrict(a.district);
    setUpazila(a.upazila ?? "");
    setArea(a.area ?? "");
    setStreet(a.street);
    setPostalCode(a.postalCode ?? "");
    setAddressType(a.addressType ?? "HOME");
    setIsDefault(a.isDefault);
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        fullName: resolvedName.trim(),
        phone: normalizeBdPhoneInput(resolvedPhone),
        division: division.trim(),
        district: district.trim(),
        upazila: upazila.trim() || undefined,
        area: area.trim() || undefined,
        street: street.trim(),
        postalCode: postalCode.trim() || undefined,
        addressType,
        isDefault,
      };
      if (editing) {
        return updateAddress(editing.id, payload);
      }
      return createAddress(payload);
    },
    onSuccess: () => {
      const wasEdit = Boolean(editing);
      resetForm();
      toast.success(
        wasEdit ? "Address updated" : "New address saved",
        "You can select this address anytime at checkout.",
      );
      void queryClient.invalidateQueries({ queryKey: ["account", "addresses"] });
    },
    onError: (err) => {
      toast.error("Could not save address", getErrorMessage(err));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAddress,
    onSuccess: (_data, deletedId) => {
      if (editing?.id === deletedId) {
        resetForm();
      }
      toast.info("Address removed");
      void queryClient.invalidateQueries({ queryKey: ["account", "addresses"] });
    },
    onError: (err) => {
      toast.error("Could not delete address", getErrorMessage(err));
    },
  });

  const defaultMutation = useMutation({
    mutationFn: (id: string) => updateAddress(id, { isDefault: true }),
    onSuccess: () => {
      toast.success("Primary delivery address updated");
      void queryClient.invalidateQueries({ queryKey: ["account", "addresses"] });
    },
    onError: (err) => {
      toast.error("Update failed", getErrorMessage(err));
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  const addresses = addrQuery.data ?? [];

  return (
    <AccountShell>
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Direct Always-Visible Address Form (No modal hunt!) */}
        <div
          ref={formCardRef}
          className="rounded-3xl border border-border bg-surface p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand" />
              <h1 className="text-base font-bold text-foreground">
                {editing ? "Update Address" : "Add Delivery Address"}
              </h1>
            </div>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div className="space-y-1">
              <Label htmlFor="addr-name">Recipient Full Name *</Label>
              <Input
                id="addr-name"
                required
                minLength={2}
                placeholder="e.g. Tariqul Islam"
                value={resolvedName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr-phone">Mobile Number *</Label>
              <Input
                id="addr-phone"
                required
                placeholder="017XXXXXXXX"
                value={resolvedPhone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="addr-div">Division *</Label>
                <Select
                  id="addr-div"
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                >
                  {BD_DIVISIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-dist">District *</Label>
                <Input
                  id="addr-dist"
                  required
                  placeholder="e.g. Dhaka"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="addr-upazila">Thana / Upazila</Label>
                <Input
                  id="addr-upazila"
                  placeholder="e.g. Banani"
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-type">Label</Label>
                <Select
                  id="addr-type"
                  value={addressType}
                  onChange={(e) =>
                    setAddressType(e.target.value as AddressType)
                  }
                >
                  <option value="HOME">Home</option>
                  <option value="OFFICE">Office</option>
                  <option value="OTHER">Other</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="addr-area">Area / Road</Label>
                <Input
                  id="addr-area"
                  placeholder="e.g. Block C, Road 11"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-post">Postal Code</Label>
                <Input
                  id="addr-post"
                  placeholder="e.g. 1213"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr-street">House / Flat / Street Details *</Label>
              <Input
                id="addr-street"
                required
                minLength={4}
                placeholder="House #12, Floor 3, Near Mosque"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2 pt-1 text-xs font-medium text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              Use as my primary delivery address
            </label>

            <Button
              type="submit"
              className="w-full h-10"
              disabled={saveMutation.isPending}
            >
              <Save className="h-4 w-4" />
              {saveMutation.isPending
                ? "Saving..."
                : editing
                  ? "Save Updated Address"
                  : "Save Delivery Address"}
            </Button>
          </form>
        </div>

        {/* Right: Saved Addresses List */}
        <div className="space-y-4 rounded-3xl border border-border bg-surface p-6 shadow-xs lg:col-span-7">
          <div className="border-b border-border pb-4">
            <h2 className="text-base font-bold text-foreground">
              Your Saved Addresses ({addresses.length})
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Click Edit on any address card to update it using the form.
            </p>
          </div>

          {addrQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </div>
          ) : addresses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-14 text-center text-xs text-muted-foreground">
              You have no saved addresses yet. Fill out the form on the left to add your first delivery address!
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={cn(
                    "flex flex-col justify-between rounded-2xl border p-4 text-xs transition-colors",
                    editing?.id === addr.id
                      ? "border-brand bg-brand-soft/40"
                      : "border-border bg-surface-subtle",
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {addr.fullName}
                      </span>
                      <div className="flex gap-1.5">
                        {addr.addressType && (
                          <Badge variant="neutral" className="text-[10px]">
                            {addr.addressType}
                          </Badge>
                        )}
                        {addr.isDefault && (
                          <Badge variant="default" className="text-[10px]">
                            Primary Address
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 leading-relaxed text-zinc-700">
                      {addr.street}
                      {addr.area ? `, ${addr.area}` : ""}
                      {addr.upazila ? `, ${addr.upazila}` : ""}, {addr.district},{" "}
                      {addr.division}
                      {addr.postalCode ? ` - ${addr.postalCode}` : ""}
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-foreground">
                      {addr.phone}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    {!addr.isDefault ? (
                      <button
                        type="button"
                        onClick={() => defaultMutation.mutate(addr.id)}
                        className="inline-flex items-center gap-1 font-semibold text-brand hover:underline cursor-pointer"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Set as Primary
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700">
                        Selected automatically at checkout
                      </span>
                    )}

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(addr)}
                        className="h-8 bg-surface text-xs"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteMutation.mutate(addr.id)}
                        className="h-8 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AccountShell>
  );
}
