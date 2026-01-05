import type { ComplianceRules, Customer, OutreachChannel } from '@/lib/types';

export type LLMProvider = 'template' | 'ollama';

export async function generateMessage(params: {
  provider: LLMProvider;
  channel: OutreachChannel;
  customer: Customer;
  rules: ComplianceRules;
  tone: 'polite' | 'firm' | 'neutral';
  purpose: 'collections' | 'verification' | 'followup';
  requiredDisclosure: string;
  forbiddenPhrases: string[];
}): Promise<string> {
  if (params.provider === 'ollama') {
    const model = process.env.OLLAMA_MODEL || 'llama3.1';
    const host = process.env.OLLAMA_HOST || 'http://localhost:11434';
    const prompt = buildPrompt(params);
    try {
      const r = await fetch(`${host}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt, stream: false })
      });
      if (!r.ok) throw new Error(`Ollama HTTP ${r.status}`);
      const j = (await r.json()) as { response?: string };
      const text = (j.response || '').trim();
      if (!text) throw new Error('Empty response');
      return text;
    } catch {
      // Fall back to deterministic template if Ollama isn't available.
      return templateMessage(params);
    }
  }

  return templateMessage(params);
}

function buildPrompt(p: Parameters<typeof generateMessage>[0]) {
  const { customer, channel, tone, purpose } = p;
  const name = customer.name || 'there';
  const overdue = customer.overdueDays ?? 0;
  const balance = customer.balance ?? 0;
  const acct = customer.accountType || 'account';

  return [
    `You are an enterprise collections/comms agent. Write a single ${channel.toUpperCase()} message.` ,
    `Tone: ${tone}. Purpose: ${purpose}.`,
    `Customer name: ${name}. Account: ${acct}. Overdue days: ${overdue}. Balance: ${balance}.`,
    `Mandatory disclosure to include verbatim: "${p.requiredDisclosure}"`,
    `Forbidden phrases (do not use): ${p.forbiddenPhrases.map((x) => `"${x}"`).join(', ') || 'none'}.`,
    `Hard rules: No threats, no legal advice, no shaming language, no promises you can't guarantee.`,
    `Return only the message text. No preamble.`
  ].join('\n');
}

function templateMessage(p: Parameters<typeof generateMessage>[0]) {
  const name = p.customer.name ? p.customer.name.split(' ')[0] : 'there';
  const overdue = p.customer.overdueDays ?? 0;
  const balance = p.customer.balance ?? 0;
  const acct = p.customer.accountType || 'account';

  const base = p.channel === 'email'
    ? `Hi ${name},\n\nThis is a reminder about your ${acct}. It is currently ${overdue} days past due with a balance of $${balance.toFixed(2)}. If you’ve already taken care of this, please disregard. If not, reply with a good time to talk or ask for payment options.\n\n${p.requiredDisclosure}\n\nThanks,\nDomu Demo Ops`
    : p.channel === 'sms'
      ? `Hi ${name} — quick reminder about your ${acct}: ${overdue} days overdue, balance $${balance.toFixed(2)}. Reply STOP to opt out. ${p.requiredDisclosure}`
      : `Hello ${name}. This is an automated reminder about your ${acct}. It is ${overdue} days overdue with a balance of $${balance.toFixed(2)}. ${p.requiredDisclosure}`;

  // Ensure forbidden phrases are not present (simple guard).
  let msg = base;
  for (const bad of p.forbiddenPhrases) {
    const re = new RegExp(bad, 'ig');
    msg = msg.replace(re, '[redacted]');
  }
  return msg;
}
