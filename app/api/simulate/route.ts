import { NextResponse } from "next/server";
import { z } from "zod";
import type { Customer, ComplianceRules, OutreachAttempt, OutreachChannel } from "@/lib/types";
import {
  runComplianceChecks,
  chooseChannel,
  aiComposeMessage,
  simulateDelivery,
} from "@/lib/rules/engine";

// ---------- helpers ----------
function makeId(): string {
  // Node 18+ supports this
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  // fallback
  return `id_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

// ---------- validation ----------
const CustomerSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  state: z.string().optional(),
  accountType: z.string().optional(),
  overdueDays: z.union([z.number(), z.string()]).optional(),
  balance: z.union([z.number(), z.string()]).optional(),
  timezone: z.string().optional(),
  preferredChannel: z.enum(["voice", "sms", "email"]).optional(),
});

const RulesSchema = z.object({
  doNotContactStates: z.array(z.string()).default([]),
  contactWindowLocal: z
    .object({
      start: z.string().default("09:00"),
      end: z.string().default("20:00"),
    })
    .default({ start: "09:00", end: "20:00" }),
  maxTouchesPerDay: z.number().int().min(0).default(2),
  forbiddenPhrases: z.array(z.string()).default([]),
  requiredDisclosure: z.string().default(""),
  escalateIfOverdueDaysAtLeast: z.number().int().min(0).default(60),
  allowVoice: z.boolean().default(true),
  allowSms: z.boolean().default(true),
  allowEmail: z.boolean().default(true),
  requireOptOutLineForSMS: z.boolean().default(true),
});

const ScenarioSchema = z
  .object({
    tone: z.enum(["polite", "neutral", "firm"]).default("polite"),
    purpose: z.enum(["collections", "verification", "followup"]).default("collections"),
    companyName: z.string().default("Acme Financial"),
    touchesSoFarToday: z.number().int().min(0).default(0),
    seed: z.number().optional(),
  })
  .default({
    tone: "polite",
    purpose: "collections",
    companyName: "Acme Financial",
    touchesSoFarToday: 0,
  });

const PayloadSchema = z.object({
  customers: z.array(CustomerSchema).min(1),
  rules: RulesSchema,
  scenario: ScenarioSchema,
});

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = PayloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const nowISO = new Date().toISOString();
  const rules = parsed.data.rules as ComplianceRules;
  const scenario = parsed.data.scenario;

  const attempts: OutreachAttempt[] = parsed.data.customers.map((cRaw) => {
    const customerId = cRaw.id ?? makeId();

    const customer: Customer = {
      ...(cRaw as any),
      id: customerId,
      overdueDays: cRaw.overdueDays == null ? undefined : Number(cRaw.overdueDays),
      balance: cRaw.balance == null ? undefined : Number(cRaw.balance),
    };

    const checks = runComplianceChecks(customer, rules, nowISO, scenario.touchesSoFarToday);

    let channel: OutreachChannel | null = null;
    let message: string | null = null;
    let flags: string[] = [];

    if (checks.allowed) {
      channel = chooseChannel(customer, rules);

      // IMPORTANT:
      // aiComposeMessage type may NOT accept companyName.
      // We keep the call type-safe and then apply companyName here.
      const msg = aiComposeMessage({
        customer,
        rules,
        channel,
        tone: scenario.tone,
        purpose: scenario.purpose,
      });

      message = msg.message;
      flags = msg.flags ?? [];

      // Apply company name branding in a safe, deterministic way
      // (doesn't depend on engine type definitions).
      if (message && scenario.companyName) {
        message = message.replace(/\bAcme Financial\b/g, scenario.companyName);
      }
    }

    const delivery = checks.allowed && channel ? simulateDelivery(channel, rules) : null;

    return {
      id: makeId(),
      customerId: customer.id,
      customerSnapshot: customer,
      allowed: checks.allowed,
      complianceReasons: checks.reasons,
      channel,
      message,
      guardrailFlags: flags,
      status: delivery?.status ?? (checks.allowed ? "skipped" : "blocked"),
      statusDetail: delivery?.detail,
      createdAt: nowISO,
    };
  });

  const metrics = {
    total: attempts.length,
    blocked: attempts.filter((a) => !a.allowed).length,
    sent: attempts.filter((a) => a.status === "sent").length,
    queued: attempts.filter((a) => a.status === "queued").length,
    failed: attempts.filter((a) => a.status === "failed").length,
    escalations: attempts.filter(
      (a) => (a.customerSnapshot.overdueDays ?? 0) >= rules.escalateIfOverdueDaysAtLeast
    ).length,
    flags: attempts.reduce<Record<string, number>>((acc, a) => {
      for (const f of a.guardrailFlags ?? []) acc[f] = (acc[f] ?? 0) + 1;
      return acc;
    }, {}),
  };

  return NextResponse.json({ nowISO, metrics, attempts });
}
