declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function sendGaEvent(eventName: string, params: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...params });
  }
}

export function trackViewTrek(trekSlug: string, trekName: string, priceInr: number | null): void {
  sendGaEvent('view_item', {
    currency: 'INR',
    value: priceInr ?? 0,
    items: [{ item_id: trekSlug, item_name: trekName, price: priceInr ?? 0 }],
  });
}

export function trackBeginCheckout(
  trekSlug: string,
  trekName: string,
  batchId: string,
  totalInr: number,
  travellerCount: number
): void {
  sendGaEvent('begin_checkout', {
    currency: 'INR',
    value: totalInr,
    items: [
      {
        item_id: `${trekSlug}-${batchId}`,
        item_name: trekName,
        quantity: travellerCount,
        price: totalInr / Math.max(travellerCount, 1),
      },
    ],
  });
}

export function trackPurchase(
  bookingReference: string,
  trekSlug: string,
  trekName: string,
  totalInr: number
): void {
  sendGaEvent('purchase', {
    transaction_id: bookingReference,
    currency: 'INR',
    value: totalInr,
    items: [{ item_id: trekSlug, item_name: trekName, price: totalInr }],
  });
}

export function trackEnquirySubmit(enquiryType: string, destinationOrTrek?: string): void {
  sendGaEvent('generate_lead', {
    enquiry_type: enquiryType,
    destination: destinationOrTrek || 'general',
  });
}
