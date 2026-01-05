import type { ComplianceRules, Customer, OutreachAttempt, OutreachChannel } from '@/lib/types';

function normalizeState(s?: string) {
  return (s ?? '').trim().toUpperCase();
}

function parseHHMM(hhmm: string): { h: number; m: number } {
  const [h, m] = hhmm.split(':').map((x) => parseInt(x, 10));
  return { h: Number.isFinite(h) ? h : 9, m: Number.isFinite(m) ? m : 0 };
}

function withinWindowLocal(now: Date, start: string, end: string): boolean {
  const { h: sh, m: sm } = parseHHMM(start);
  const { h: eh, m: em } = parseHHMM(end);
  const mins = now.getHours() * 60 + now.getMinutes();
  const startM = sh * 60 + sm;
  const endM = eh * 60 + em;
  if (startM <= endM) return mins >= startM && mins <= endM;
  // overnight window
  return mins >= startM || mins <= endM;
}

export function runComplianceChecks(
  customer: Customer,
  rules: ComplianceRules,
  nowISO: string,
  touchesToday: number
): { allowed: boolean; reasons: string[] } {
  const reasons: string[] = [];

  const state = normalizeState(customer.state);
  if (state && rules.doNotContactStates.map(normalizeState).includes(state)) {
    reasons.push(`Do-not-contact state: ${state}`);
  }

  const now = new Date(nowISO);
  if (!withinWindowLocal(now, rules.contactWindowLocal.start, rules.contactWindowLocal.end)) {
    reasons.push(
      `Outside contact window (${rules.contactWindowLocal.start}–${rules.contactWindowLocal.end} local)`
    );
  }

  if (touchesToday >= rules.maxTouchesPerDay) {
    reasons.push(`Max touches/day exceeded (${touchesToday}/${rules.maxTouchesPerDay})`);
  }

  return { allowed: reasons.length === 0, reasons };
}

export function chooseChannel(customer: Customer, rules: ComplianceRules): OutreachChannel {
  const allowVoice = rules.allowVoice && !!customer.phone;
  const allowSms = rules.allowSms && !!customer.phone;
  const allowEmail = rules.allowEmail && !!customer.email;

  // Respect preference if possible
  if (customer.preferredChannel === 'email' && allowEmail) return 'email';
  if (customer.preferredChannel === 'sms' && allowSms) return 'sms';
  if (customer.preferredChannel === 'voice' && allowVoice) return 'voice';

  // Heuristic: higher overdue => voice, medium => sms, low => email
  const overdue = customer.overdueDays ?? 0;
  if (overdue >= 30 && allowVoice) return 'voice';
  if (overdue >= 10 && allowSms) return 'sms';
  if (allowEmail) return 'email';
  if (allowSms) return 'sms';
  return 'voice';
}

export function aiComposeMessage(params: {
  customer: Customer;
  rules: ComplianceRules;
  channel: OutreachChannel;
  tone: 'polite' | 'neutral' | 'firm';
  purpose: 'collections' | 'verification' | 'followup';
}): { message: string; flags: string[] } {
  const { customer, rules, channel, tone, purpose } = params;
  const flags: string[] = [];

  const name = customer.name || 'there';
  const acct = customer.accountType || 'account';
  const overdue = typeof customer.overdueDays === 'number' ? customer.overdueDays : undefined;
  const bal = typeof customer.balance === 'number' ? customer.balance : undefined;

  const greeting = tone === 'firm' ? `Hello ${name},` : `Hi ${name},`;
  const opener =
    purpose === 'verification'
      ? `We’re reaching out to verify details related to your ${acct}.`
      : purpose === 'followup'
        ? `Following up regarding your ${acct}.`
        : `We’re reaching out regarding your ${acct}.`;

  const details =
    overdue != null
      ? `It appears to be ${overdue} day${overdue === 1 ? '' : 's'} past due.`
      : `We’d like to discuss next steps.`;

  const balanceLine = bal != null ? `Current balance: $${bal.toFixed(2)}.` : '';

  let channelCTA = '';
  if (channel === 'sms') {
    channelCTA = rules.requireOptOutLineForSMS
      ? `Reply STOP to opt out.`
      : `Reply to this message if you have questions.`;
  } else if (channel === 'email') {
    channelCTA = `Reply to this email or contact us to discuss options.`;
  } else {
    channelCTA = `If now isn’t a good time, let us know and we’ll schedule a better time.`;
  }

  const disclosure = rules.requiredDisclosure ? ` ${rules.requiredDisclosure}` : '';

  // Compose
  let message = `${greeting} ${opener} ${details} ${balanceLine} ${channelCTA}${disclosure}`.replace(
    /\s+/g,
    ' '
  ).trim();

  // Guardrails: forbidden phrase scan + soften anything that could look like a threat
  const lower = message.toLowerCase();
  for (const p of rules.forbiddenPhrases) {
    const pl = p.toLowerCase().trim();
    if (!pl) continue;
    if (lower.includes(pl)) {
      flags.push(`forbidden_phrase:${pl}`);
    }
  }

  // Very light “policy” checks
  if (/arrest|lawsuit|threat/i.test(message)) {
    flags.push('tone_risk:threat_like');
  }

  // If flags exist, redact risky words to demonstrate remediation
  if (flags.length) {
    message = message
      .replace(/arrest/gi, 'legal action')
      .replace(/lawsuit/gi, 'formal action')
      .replace(/threat/gi, 'notice');
  }

  return { message, flags };
}

export function simulateDelivery(
  channel: OutreachChannel,
  rules: ComplianceRules
): { status: OutreachAttempt['status']; detail?: string } {
  // Deterministic-ish failure simulation based on channel.
  const r = Math.random();
  const baseFail = channel === 'voice' ? 0.18 : channel === 'sms' ? 0.12 : 0.08;
  if (r < baseFail) {
    const detail =
      channel === 'voice'
        ? 'SIP 503: upstream unavailable'
        : channel === 'sms'
          ? 'Carrier rejected'
          : 'SMTP tempfail';
    return { status: 'failed', detail };
  }
  if (r < baseFail + 0.06) {
    return { status: 'queued', detail: 'Queued for retry window' };
  }
  return { status: 'sent' };
}
