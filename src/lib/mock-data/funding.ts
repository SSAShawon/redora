export type FundingPaymentMethod = "Card" | "bKash" | "Nagad" | "Bank Transfer";
export type FundingStatus = "Demo Completed" | "Demo Pending";

export interface DemoFundingRecord {
  id: string;
  supporterName: string;
  amountBdt: number;
  method: FundingPaymentMethod;
  status: FundingStatus;
  date: string;
  note: string;
}

export const DEMO_FUNDING_GOAL_BDT = 250000;

export const INITIAL_DEMO_FUNDING: DemoFundingRecord[] = [
  {
    id: "fund-01",
    supporterName: "Nusrat Jahan (Demo)",
    amountBdt: 5000,
    method: "bKash",
    status: "Demo Completed",
    date: "2026-12-16",
    note: "Blood screening & donor outreach support",
  },
  {
    id: "fund-02",
    supporterName: "Tanvir Ahmed (Demo)",
    amountBdt: 2500,
    method: "Card",
    status: "Demo Completed",
    date: "2026-12-15",
    note: "Emergency coordination logistics",
  },
  {
    id: "fund-03",
    supporterName: "Farhana Yasmin (Demo)",
    amountBdt: 1500,
    method: "Nagad",
    status: "Demo Completed",
    date: "2026-12-14",
    note: "Community blood drive awareness",
  },
  {
    id: "fund-04",
    supporterName: "Tasnim Chowdhury (Demo)",
    amountBdt: 10000,
    method: "Bank Transfer",
    status: "Demo Pending",
    date: "2026-12-13",
    note: "District hospital cold-chain kit",
  },
  {
    id: "fund-05",
    supporterName: "Ashraful Alam (Demo)",
    amountBdt: 1000,
    method: "bKash",
    status: "Demo Completed",
    date: "2026-12-11",
    note: "General platform support",
  },
];
