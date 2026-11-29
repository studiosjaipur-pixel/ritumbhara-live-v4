"use client";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

// Records a paid booking once per payment ref (reloading the confirmation page doesn't count it twice).
export default function PurchaseTracker(props: { txnId: string; value: number; stay: string; nights?: number }) {
  useEffect(function () {
    if (!props.txnId || !(props.value > 0)) return;
    const key = "rb_purchase_" + props.txnId;
    try {
      if (window.localStorage.getItem(key)) return;
    } catch {}
    // Scripts load after the page; wait briefly for them.
    const t = window.setTimeout(function () {
      try { window.localStorage.setItem(key, "1"); } catch {}
      track("purchase", "Purchase", { transaction_id: props.txnId, value: props.value, currency: "INR", item_id: props.stay });
    }, 1500);
    return function () { window.clearTimeout(t); };
  }, [props.txnId, props.value, props.stay]);
  return null;
}
