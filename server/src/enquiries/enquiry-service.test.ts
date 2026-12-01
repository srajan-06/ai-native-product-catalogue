import { describe, expect, it, vi } from 'vitest';
import { EnquiryService } from './enquiry-service.js';
import type { EmailSender, EnquiryInput } from './enquiry.js';

describe('EnquiryService', () => {
  it('sends a notification containing the submitted enquiry details', async () => {
    const sendEnquiry = vi.fn(async () => {});
    const emailSender: EmailSender = { sendEnquiry };
    const service = new EnquiryService(emailSender);

    const input: EnquiryInput = {
      productId: 12,
      name: 'Alex Customer',
      email: 'alex@example.com',
      phone: '0400000000',
      message: 'Please contact me about availability'
    };

    await service.submit(input);

    expect(sendEnquiry).toHaveBeenCalledOnce();
    expect(sendEnquiry).toHaveBeenCalledWith(
      expect.objectContaining({
        ...input,
        id: expect.any(String),
        createdAt: expect.any(String)
      })
    );
  });

  it('passes notification failures back to the caller', async () => {
    const emailSender: EmailSender = {
      sendEnquiry: vi.fn(async () => {
        throw new Error('Notification failed');
      })
    };
    const service = new EnquiryService(emailSender);

    await expect(
      service.submit({
        productId: 1,
        name: 'Alex Customer',
        email: 'alex@example.com'
      })
    ).rejects.toThrow('Notification failed');
  });
});