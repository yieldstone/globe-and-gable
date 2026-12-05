import { describe, expect, it } from "vitest";
import { reportLeadSchema } from "./report-lead";

describe("investment report lead requirement", () => {
  it("requires Name before a full PDF report download", () => {
    expect(reportLeadSchema.safeParse({ fullName: "", email: "buyer@example.com" }).success).toBe(false);
    expect(reportLeadSchema.safeParse({ fullName: "Alex Buyer", email: "buyer@example.com" }).success).toBe(true);
  });
  it("requires a valid Email before a full PDF report download", () => {
    expect(reportLeadSchema.safeParse({ fullName: "Alex Buyer", email: "" }).success).toBe(false);
    expect(reportLeadSchema.safeParse({ fullName: "Alex Buyer", email: "not-an-email" }).success).toBe(false);
    expect(reportLeadSchema.safeParse({ fullName: "Alex Buyer", email: "buyer@example.com" }).success).toBe(true);
  });
});