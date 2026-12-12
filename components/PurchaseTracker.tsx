"use client";
import { measureBooking } from "@/components/AdMeasurement";
import { useEffect } from "react";
import { ANALYTICS_ON, track } from "@/lib/analytics";

// Runs only after the server has verified payment and obtained a confirmed reservation code.
export default function PurchaseTracker(props: { txnId: string; value: number; stay: string }) {
  useEffect(function () {
    measureBooking(props.stay, "order_created", props.txnId);
    if (!ANALYTICS_ON || !props.txnId || !Number.isFinite(props.value) || props.value <= 0) return;
    const key = "rb_purchase_" + props.txnId;
    try { if (window.localStorage.getItem(key)) return; } catch {}
    function send() {
      const queued = track("purchase", "Purchase", {
        transaction_id: props.txnId,
        value: props.value,
        currency: "INR",
        item_id: props.stay,
        items: [{ item_id: props.stay, price: props.value, quantity: 1 }],
      });
      if (queued) {
        try { window.localStorage.setItem(key, "1"); } catch {}
      }
      return queued;
    }
    const timer = window.setTimeout(function () {
      if (!send()) {
        const retry = window.setTimeout(send, 1500);
        cancel = function () { window.clearTimeout(retry); };
      }
    }, 0);
    let cancel = function () {};
    return function () { window.clearTimeout(timer); cancel(); };
  }, [props.txnId, props.value, props.stay]);
  return null;
}
