// Online payment (PayU) settings for direct bookings on ritumbhara.com.
// Owner-confirmed (29 Nov 2026): free cancellation up to 1 day before check-in.
export const freeCancellationDays = 1;

export const onlinePaymentPolicy = {
  cancellation:
    "Free cancellation up to " + freeCancellationDays + (freeCancellationDays === 1 ? " day" : " days") + " before check-in, with a full refund to your original payment method. Cancellations after that are non-refundable.",
  payment: "Pay the full amount now, securely through PayU (UPI, cards, net banking, wallets).",
};
