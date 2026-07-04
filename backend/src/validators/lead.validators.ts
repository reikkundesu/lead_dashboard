import { z } from "zod";

const isoDate = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "Must be a valid date",
});

export const listLeadsQuerySchema = z.object({
  search: z.string().trim().optional().default(""),
  status: z.string().trim().optional().default(""),
  source: z.string().trim().optional().default(""),
  sortBy: z
    .enum([
      "firstName",
      "lastName",
      "email",
      "vehicleOfInterest",
      "dateReceived",
      "createdAt",
      "status",
      "source",
    ])
    .optional()
    .default("dateReceived"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const createLeadSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(""),
  vehicleOfInterest: z.string().trim().min(1).max(160),
  source: z.string().trim().min(1).max(100),
  status: z.string().trim().min(1).max(100),
  dateReceived: isoDate,
});

export const updateLeadSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(""),
  vehicleOfInterest: z.string().trim().min(1).max(160),
  source: z.string().trim().min(1).max(100),
  dateReceived: isoDate,
});

export const changeStatusSchema = z.object({
  status: z.string().trim().min(1).max(100),
  note: z.string().trim().max(300).optional().default(""),
});

export type ListLeadsQuery = z.infer<typeof listLeadsQuerySchema>;
export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;
