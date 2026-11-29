// Online payment (PayU) settings for direct bookings on ritumbhara.com.
// OWNER TO CONFIRM: the number of days for free cancellation. 7 is a placeholder until confirmed.
export const freeCancellationDays = 7;

export const onlinePaymentPolicy = {
  cancellation:
    "Free cancellation up to " + freeCancellationDays + " days before check-in, with a full refund to your original payment method. Cancellations after that are non-refundable.",
  payment: "Pay the full amount now, securely through PayU (UPI, cards, net banking, wallets).",
};
