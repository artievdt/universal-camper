import { z } from 'zod';

const phoneRegex = /^[+]?[0-9\s-]{8,16}$/;

export const travellerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  age: z.coerce.number().int().min(8, 'Minimum age is 8 years').max(75, 'Maximum age is 75 years'),
  gender: z.enum(['Male', 'Female', 'Other']),
  idType: z.enum(['Aadhaar', 'Passport', 'Driving Licence', 'Voter ID']),
  emergencyContactName: z.string().trim().min(2, 'Emergency contact name is required').max(80),
  emergencyContactPhone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Enter a valid emergency contact phone number'),
});

export const bookingCreateSchema = z.object({
  trekSlug: z.string().trim().min(1, 'Select a trek'),
  batchId: z.string().trim().min(1, 'Select an upcoming batch'),
  packageOption: z.enum(['base-to-base', 'transit-hub-pickup']),
  travellerCount: z.coerce.number().int().min(1).max(12),
  offloadBackpack: z.boolean().default(false),
  travellers: z.array(travellerSchema).min(1, 'Add at least one traveller').max(12),
  policyAccepted: z.literal(true, {
    message: 'You must accept the Booking, Cancellation & Refund Policies before payment.',
  }),
});

export const razorpayOrderCreateSchema = z.object({
  bookingReference: z.string().trim().min(4),
});

export const razorpayVerifySchema = z.object({
  bookingReference: z.string().trim().min(4),
  razorpay_order_id: z.string().trim().min(4),
  razorpay_payment_id: z.string().trim().min(4),
  razorpay_signature: z.string().trim().min(8),
  sandbox: z.boolean().optional(),
});

export const enquirySchema = z.object({
  enquiryType: z.enum(['contact', 'corporate', 'customized', 'group', 'school-college']),
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid phone number'),
  destinationOrTrek: z.string().trim().max(120).optional().default(''),
  preferredMonth: z.string().trim().max(40).optional().default(''),
  groupSize: z.coerce.number().int().min(1).max(500).optional(),
  organization: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(10, 'Tell us briefly about your plans').max(2000),
  website: z.string().max(0, 'Bot submission rejected').optional().default(''),
});

export const careerApplicationSchema = z.object({
  roleTitle: z.string().trim().min(2, 'Select a role').max(100),
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid phone number'),
  city: z.string().trim().min(2, 'City or mountain base is required').max(80),
  certifications: z.string().trim().min(3, 'List BMC/AMC, WFA, or guiding experience').max(400),
  experienceSummary: z
    .string()
    .trim()
    .min(15, 'Summarize your trail or field experience')
    .max(2000),
  website: z.string().max(0, 'Bot submission rejected').optional().default(''),
});

export const otpRequestSchema = z.object({
  channel: z.enum(['email', 'phone']),
  identifier: z.string().trim().min(5, 'Enter a valid email or phone number').max(120),
});

export const otpVerifySchema = z.object({
  channel: z.enum(['email', 'phone']),
  identifier: z.string().trim().min(5).max(120),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
  fullName: z.string().trim().min(2).max(80).optional(),
});

export const googleAuthSchema = z.object({
  email: z.string().trim().email(),
  fullName: z.string().trim().min(2).max(80),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid phone number'),
  emergencyContactName: z.string().trim().min(2).max(80),
  emergencyContactPhone: z.string().trim().regex(phoneRegex, 'Enter a valid emergency phone'),
  bloodGroup: z.string().trim().max(10).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
});

export type BookingCreateInput = z.infer<typeof bookingCreateSchema>;
export type EnquiryInput = z.infer<typeof enquirySchema>;
export type CareerApplicationInput = z.infer<typeof careerApplicationSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
