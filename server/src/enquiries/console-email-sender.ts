import type { Enquiry, EmailSender } from './enquiry.js';

export class ConsoleEmailSender implements EmailSender {
  async sendEnquiry(enquiry: Enquiry): Promise<void> {
    console.log('[Enquiry received; email not configured]', enquiry);
  }
}