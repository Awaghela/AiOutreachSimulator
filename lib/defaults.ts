import type { ComplianceRules } from '@/lib/types';

export const DEFAULT_RULES: ComplianceRules = {
  doNotContactStates: ['NY'],
  contactWindowLocal: { start: '09:00', end: '20:00' },
  maxTouchesPerDay: 2,
  forbiddenPhrases: ['lawsuit', 'arrest', 'threat', 'guarantee'],
  requiredDisclosure:
    'This is an attempt to collect a debt and any information obtained will be used for that purpose.',
  escalateIfOverdueDaysAtLeast: 60,
  allowVoice: true,
  allowSms: true,
  allowEmail: true,
  requireOptOutLineForSMS: true
};

export const DEFAULT_TEMPLATES = {
  sms: 'Hi {name} — this is {company}. We’re reaching out about your {accountType} account. If now isn’t a good time, reply STOP to opt out.',
  emailSubject: 'Regarding your {accountType} account',
  emailBody:
    'Hello {name},\n\nWe’re contacting you about your {accountType} account, which is currently {overdueDays} days past due. Please reply to this email or call us back to discuss options.\n\n{disclosure}\n',
  voiceScript:
    'Hi {name}, this is {company} calling about your {accountType} account. We’d like to discuss options for bringing it current. {disclosure}'
};

export const DEFAULT_COMPANY = {
  company: 'Acme Financial',
  senderName: 'Customer Support',
  phoneCallback: '+1 (800) 555-0100',
  emailFrom: 'support@acmefinancial.example'
};
