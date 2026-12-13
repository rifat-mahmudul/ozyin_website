"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Eye, Package } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountShell } from "@/features/account/account-shell";
import { formatBdt, formatDateTime } from "@/lib/utils";
import { fetchMyOrders } from "@/services/account.service";
import type { OrderStatus } from "@/types/api";

function getStatusVariant(status: OrderStatus) {
  if (status === "DELIVERED") return "success";
  if (status === "CANCELLED" || status === "RETURNED" || status === "REFUNDED")
    return "danger";
  if (status === "PENDING") return "warning";
  return "default";
}

export default function AccountOrdersPage() {
  const { isAuthenticated } = useStore();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"" | OrderStatus>("");

  const ordersQuery = useQuery({
    queryKey: ["account", "orders", { page, status }],
    queryFn: () =>
      fetchMyOrders({
        page,
        limit: 10,
        status: status || undefined,
      }),
    enabled: isAuthenticated,
  });

  const orders = ordersQuery.data?.orders ?? [];
  const meta = ordersQuery.data?.meta;

  return (
    <AccountShell>
      <div className="space-y-4 rounded-3xl border border-border bg-surface p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-brand" />
            <h1 className="text-lg font-bold text-foreground">
              My Orders ({meta?.total ?? orders.length})
            </h1>
          </div>

          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as "" | OrderStatus);
              setPage(1);
            }}
            className="w-44"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="RETURNED">Returned</option>
          </Select>
        </div>

        {ordersQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center">
            <Package className="mx-auto h-10 w-10 text-zinc-300" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              No orders found
            </p>
            <Link href="/shop" className="mt-4 inline-block">
              <Button size="sm">Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface-subtle p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-foreground">
                      {order.orderNumber}
                    </span>
                    <Badge variant={getStatusVariant(order.status)}>
                      {order.status}
                    </Badge>
                    {order.payment && (
                      <Badge variant="neutral" className="text-[10px]">
                        {order.payment.method} • {order.payment.status}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {order.items.length} item(s) • Placed{" "}
                    {formatDateTime(order.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-mono text-base font-bold text-brand">
                      {formatBdt(order.totalAmount)}
                    </p>
                  </div>
                  <Link
                    href={`/account/orders/${encodeURIComponent(order.orderNumber)}`}
                  >
                    <Button size="sm" variant="outline">
                      <Eye className="h-3.5 w-3.5" />
                      Track
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border pt-4 text-xs">
            <span className="text-muted-foreground">
              Page {meta.page} of {meta.totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={meta.page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={meta.page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </AccountShell>
  );
}
