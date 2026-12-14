"use client"; // dropdown with state

import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/app/actions/admin-orders";

const OPTIONS = [
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function OrderStatusSelect({
  orderId,
  current,
  locked,
}: {
  orderId: string;
  current: string;
  locked: boolean; // true for unpaid orders
}) {
  const [value, setValue] = useState(current);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    const previous = value;
    setValue(next); // show the change instantly
    setError("");

    startTransition(async () => {
      const res = await updateOrderStatus(orderId, next);
      // Server said no: put the old value back
      if (!res.ok) {
        setValue(previous);
        setError(res.error);
      }
    });
  }

  return (
    <div>
      <select
        value={value}
        onChange={onChange}
        disabled={locked || isPending}
        className="border bg-white px-2 py-1 text-sm disabled:opacity-50"
      >
        {/* "pending" can't be chosen, it only shows for unpaid orders */}
        {value === "pending" && (
          <option value="pending" disabled>
            Pending
          </option>
        )}
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}