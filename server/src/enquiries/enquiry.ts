export interface EnquiryInput {
    productId: number;
    name: string;
    email: string;
    phone?: string;
    message?: string;
  }
  
export interface Enquiry {
    id: string;
    productId: number;
    name: string;
    email: string;
    phone?: string;
    message?: string;
    createdAt: string;
  }
  
export interface EmailSender {
    sendEnquiry(enquiry: Enquiry): Promise<void>;
  }