"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { formatBdt } from "@/lib/utils";
import { fetchPopupOffers } from "@/services/checkout.service";

const DISMISSED_KEY = "ozyin_dismissed_offer_ids";

function readDismissed(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.sessionStorage.getItem(DISMISSED_KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export function OfferPopupModal() {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() =>
    readDismissed(),
  );

  const offersQuery = useQuery({
    queryKey: ["store", "popup-offers"],
    queryFn: fetchPopupOffers,
    staleTime: 2 * 60 * 1000,
  });

  const activeOffer =
    (offersQuery.data ?? []).find((o) => o.showPopup && !dismissedIds.has(o.id)) ??
    null;

  const handleClose = () => {
    if (!activeOffer) return;
    const next = new Set(dismissedIds);
    next.add(activeOffer.id);
    setDismissedIds(next);
    try {
      window.sessionStorage.setItem(DISMISSED_KEY, JSON.stringify([...next]));
    } catch {
      // Ignore storage error
    }
  };

  if (!activeOffer) return null;

  return (
    <Dialog
      open={Boolean(activeOffer)}
      onClose={handleClose}
      title={activeOffer.popupTitle ?? activeOffer.title}
      description={activeOffer.subtitle ?? undefined}
      className="max-w-md"
    >
      <div className="space-y-4">
        {activeOffer.popupImage && (
          <div className="overflow-hidden rounded-xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeOffer.popupImage}
              alt={activeOffer.title}
              className="h-44 w-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {activeOffer.badgeText && (
            <Badge variant="default">
              <Sparkles className="h-3 w-3" />
              {activeOffer.badgeText}
            </Badge>
          )}
          {activeOffer.freeDelivery && (
            <Badge variant="success">Free Delivery Unlocked</Badge>
          )}
          {activeOffer.minOrderAmount && (
            <Badge variant="neutral">
              Min. Spend{" "}
              {formatBdt(activeOffer.minOrderAmount, { compactDecimals: true })}
            </Badge>
          )}
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          {activeOffer.popupDescription ??
            "Eligible orders automatically receive this offer discount at checkout."}
        </p>

        <div className="flex gap-2">
          <Link
            href={activeOffer.ctaUrl || "/shop"}
            onClick={handleClose}
            className="flex-1"
          >
            <Button className="w-full">
              {activeOffer.ctaText || "Shop Offer"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Button type="button" variant="outline" onClick={handleClose}>
            Later
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
