import { randomUUID } from 'node:crypto';
import type { EmailSender, Enquiry, EnquiryInput } from './enquiry.js';

export class EnquiryService {
  constructor(private readonly emailSender: EmailSender) {}

  async submit(input: EnquiryInput): Promise<void> {
    const enquiry: Enquiry = {
      id: randomUUID(),
      ...input,
      createdAt: new Date().toISOString()
    };

    await this.emailSender.sendEnquiry(enquiry);
  }
}