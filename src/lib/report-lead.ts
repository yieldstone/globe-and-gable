import { z } from "zod";

export const reportLeadSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email.").max(255),
});