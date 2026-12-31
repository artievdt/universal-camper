export const GST_RATE = 0.05;
export const OFFLOAD_FEE_PER_DAY_INR = 350;

export function formatInr(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'On Request';
  }
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export interface PriceBreakdown {
  unitPriceInr: number | null;
  travellerCount: number;
  baseAmountInr: number | null;
  offloadAmountInr: number;
  pickupAddonInr: number;
  subtotalInr: number | null;
  gstAmountInr: number | null;
  totalAmountInr: number | null;
}

export function calculateBookingPrice(params: {
  unitPriceInr: number | null;
  travellerCount: number;
  durationDays: number;
  offloadBackpack: boolean;
  packageOption: 'base-to-base' | 'transit-hub-pickup';
}): PriceBreakdown {
  if (params.unitPriceInr === null) {
    return {
      unitPriceInr: null,
      travellerCount: params.travellerCount,
      baseAmountInr: null,
      offloadAmountInr: 0,
      pickupAddonInr: 0,
      subtotalInr: null,
      gstAmountInr: null,
      totalAmountInr: null,
    };
  }

  const baseAmountInr = params.unitPriceInr * params.travellerCount;
  const offloadAmountInr = params.offloadBackpack
    ? OFFLOAD_FEE_PER_DAY_INR * Math.max(1, params.durationDays - 1) * params.travellerCount
    : 0;
  const pickupAddonInr =
    params.packageOption === 'transit-hub-pickup' ? 1200 * params.travellerCount : 0;

  const subtotalInr = baseAmountInr + offloadAmountInr + pickupAddonInr;
  const gstAmountInr = Math.round(subtotalInr * GST_RATE);
  const totalAmountInr = subtotalInr + gstAmountInr;

  return {
    unitPriceInr: params.unitPriceInr,
    travellerCount: params.travellerCount,
    baseAmountInr,
    offloadAmountInr,
    pickupAddonInr,
    subtotalInr,
    gstAmountInr,
    totalAmountInr,
  };
}
