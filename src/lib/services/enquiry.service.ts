import { apiPost } from '@/lib/api/api-client';
import type { EnquiryInput } from '@/lib/validation';

/**
 * Submits contact/corporate/custom tour enquiries to the backend API
 * (assumed endpoint: POST /api/v1/enquiries).
 */
export async function submitEnquiry(
  payload: EnquiryInput
): Promise<{ referenceId: string; message: string }> {
  const response = await apiPost<unknown>('enquiries', {
    enquiryType: payload.enquiryType,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    destinationOrTrek: payload.destinationOrTrek,
    preferredMonth: payload.preferredMonth,
    organization: payload.organization,
    groupSize: payload.groupSize,
    message: payload.message,
  });

  const root =
    response && typeof response === 'object' ? (response as Record<string, unknown>) : {};
  const data =
    root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : root;

  return {
    referenceId: String(data.referenceId ?? data._id ?? data.id ?? 'ENQ-RECEIVED'),
    message: String(root.message ?? 'Enquiry submitted successfully.'),
  };
}
