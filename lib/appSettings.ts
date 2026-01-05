export type AppSettings = {
  companyName: string;
  senderName: string;
  phoneCallback: string;
  emailFrom: string;
};

export const DEFAULT_SETTINGS: AppSettings = {
  companyName: 'Acme Financial',
  senderName: 'Customer Support',
  phoneCallback: '+1 (800) 555-0100',
  emailFrom: 'support@acmefinancial.example'
};
