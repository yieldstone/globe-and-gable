import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  handlers: [] as Array<(input: unknown) => Promise<unknown>>,
  middleware: vi.fn(),
  insert: vi.fn(),
  filters: new Map<string, string>(),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: (value: unknown) => { mocks.middleware(value); return builder; },
      inputValidator: () => builder,
      handler: (callback: (input: unknown) => Promise<unknown>) => {
        mocks.handlers.push(callback);
        return callback;
      },
    };
    return builder;
  },
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: "verified-session" }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => {
      const query = {
        select: () => query,
        eq: (column: string, value: string) => { mocks.filters.set(column, value); return query; },
        maybeSingle: async () => ({
          data: mocks.filters.get("id") === "property-a"
            && (!mocks.filters.has("user_id") || mocks.filters.get("user_id") === "seller-a")
            ? { seller_phone: "+15555550123" } : null,
          error: null,
        }),
        insert: mocks.insert,
      };
      return query;
    },
  },
}));

import "./inquiries.functions";

async function callHandler(index: number, input: unknown) {
  const handler = mocks.handlers[index];
  if (!handler) throw new Error("Missing server handler");
  return handler(input);
}

beforeEach(() => {
  mocks.filters.clear();
  mocks.insert.mockReset().mockResolvedValue({ error: null });
});

describe("seller phone authorization", () => {
  it("requires the verified-session middleware", () => {
    expect(mocks.middleware).toHaveBeenCalledWith(["verified-session"]);
  });
  it("denies a signed-in visitor another seller's phone", async () => {
    expect(await callHandler(0, { data: { propertyId: "property-a" }, context: { userId: "visitor-b" } })).toEqual({ phone: null });
    expect(mocks.filters.get("user_id")).toBe("visitor-b");
  });
  it("allows an owner their own listing phone", async () => {
    expect(await callHandler(0, { data: { propertyId: "property-a" }, context: { userId: "seller-a" } })).toEqual({ phone: "+15555550123" });
  });
  it("rejects missing caller identity without reading phones", async () => {
    expect(await callHandler(0, { data: { propertyId: "property-a" }, context: {} })).toEqual({ phone: null });
    expect(mocks.filters.size).toBe(0);
  });
  it("does not allow caller-supplied owner identity", async () => {
    expect(await callHandler(0, { data: { propertyId: "property-a", userId: "seller-a" }, context: { userId: "visitor-b" } })).toEqual({ phone: null });
  });
  it("still unlocks contact after a successfully saved inquiry", async () => {
    expect(await callHandler(2, { data: { propertyId: "property-a", fullName: "Buyer", email: "buyer@example.com", message: "Viewing request" } })).toEqual({ phone: "+15555550123" });
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ property_id: "property-a", email: "buyer@example.com" }));
  });
  it("does not unlock contact when inquiry saving fails", async () => {
    mocks.insert.mockResolvedValue({ error: { message: "failed" } });
    await expect(callHandler(2, { data: { propertyId: "property-a", fullName: "Buyer", email: "buyer@example.com", message: "Viewing request" } })).rejects.toThrow("Could not send your inquiry");
    expect(mocks.filters.size).toBe(0);
  });
});