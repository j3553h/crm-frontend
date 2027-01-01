export type ActivityType = "Unknown" | "Call" | "Email" | "Meeting" | "Note";

export interface Company {
  id: number;
  name: string;
  industry: string | null;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  companyName: string | null;
}

export interface Activity {
  id: number;
  customerId: number;
  customerName: string;
  type: ActivityType;
  description: string | null;
  createdAt: string; // JSON has no Date type
}