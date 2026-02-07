import { AgentType } from "../agents";

export interface KnowledgeItem {
  id: string;
  category: AgentType;
  title: string;
  content: string;
  tags: string[];
  status?: "critical" | "warning" | "info" | "success";
}

export const JAPAN_KNOWLEDGE_BASE: KnowledgeItem[] = [
  // VISA & LEGAL
  {
    id: "jp-visa-01",
    category: "visa",
    title: "Digital Nomad Visa (Specific Activity)",
    content: "Japan launched a 6-month Digital Nomad Visa in March 2024. Requires annual income > ¥10M (approx $68k USD) and private health insurance. Non-renewable; must leave for 6 months before re-applying.",
    tags: ["visa", "requirements", "income"],
    status: "info"
  },
  {
    id: "jp-visa-02",
    category: "visa",
    title: "Residence Card (Zairyu Card)",
    content: "Essential for long-term stays (>3 months). Must register address at local ward office (Kuyakusho) within 14 days of moving. Required for bank accounts and phone contracts.",
    tags: ["legal", "registration", "mandatory"],
    status: "critical"
  },
  {
    id: "jp-visa-03",
    category: "visa",
    title: "My Number Card",
    content: "Japan's social security and tax number system. Optional but highly recommended for online administrative services and convenience store certificate issuance.",
    tags: ["legal", "admin"],
    status: "info"
  },

  // HOUSING
  {
    id: "jp-house-01",
    category: "housing",
    title: "Initial Costs (Key Money & Gift Money)",
    content: "Expect to pay 4-6 months' rent upfront. Includes: Shikikin (Deposit), Reikin (Key Money/Gift - non-refundable), Agency Fee, Guarantor Fee, and Fire Insurance.",
    tags: ["cost", "rent", "upfront"],
    status: "warning"
  },
  {
    id: "jp-house-02",
    category: "housing",
    title: "Guarantor Companies",
    content: "Most foreigners need a guarantor company (hoshonin-gaisha) rather than a personal guarantor. Costs 50-100% of one month's rent initially + annual renewal fee.",
    tags: ["requirements", "paperwork"],
    status: "info"
  },
  {
    id: "jp-house-03",
    category: "housing",
    title: "UR Housing (Urban Renaissance)",
    content: "Government-backed housing with NO key money, NO renewal fees, and NO guarantor required. Very popular for foreigners but competitive availability.",
    tags: ["hack", "budget", "recommendation"],
    status: "success"
  },

  // MONEY
  {
    id: "jp-money-01",
    category: "finance",
    title: "Opening a Bank Account",
    content: "Difficult for first 6 months. 'Sony Bank' and 'Rakuten Bank' are foreigner-friendly online options. 'Japan Post Bank' (Yucho) is easiest for new arrivals but has limited online features.",
    tags: ["banking", "setup"],
    status: "warning"
  },
  {
    id: "jp-money-02",
    category: "finance",
    title: "Cash is King",
    content: "While improving, many clinics, small restaurants, and rural areas still only accept cash. Always carry at least ¥10,000.",
    tags: ["culture", "payment"],
    status: "info"
  },

  // SOCIAL & CULTURE
  {
    id: "jp-social-01",
    category: "community",
    title: "Neighborhood Associations (Chonaikai)",
    content: "Local voluntary groups that manage trash collection points and festivals. Joining is optional but good for community relations; involves a small monthly fee.",
    tags: ["community", "etiquette"],
    status: "info"
  },
  {
    id: "jp-social-02",
    category: "community",
    title: "Silence on Trains",
    content: "Talking on the phone is strictly prohibited. Conversations should be hushed. Set phone to 'Mana Mode' (silent).",
    tags: ["etiquette", "transport", "rule"],
    status: "warning"
  },

  // DAILY LIFE
  {
    id: "jp-daily-01",
    category: "lifestyle", // Mapped to 'daily' conceptually
    title: "Trash Separation",
    content: "Extremely strict. Burnable, Non-burnable, PET bottles, Cans, Glass, Cardboard. Specific bags required in some wards. collection days vary by neighborhood.",
    tags: ["rules", "daily", "chores"],
    status: "critical"
  },
  {
    id: "jp-daily-02",
    category: "lifestyle",
    title: "Suica/Pasmo IC Cards",
    content: "Essential for trains, buses, vending machines, and convenience stores. Add to Apple Wallet for easy recharge.",
    tags: ["transport", "convenience"],
    status: "success"
  },

  // CAREER
  {
    id: "jp-career-01",
    category: "connectivity", // Mapped conceptually or creating new 'career' mapping if needed, let's use connectivity for 'work' related for now or add career to type
    title: "Business Cards (Meishi)",
    content: "Still vital. Exchange with two hands, bow slightly, study received card carefully before placing it on the table (never in pocket immediately).",
    tags: ["etiquette", "business"],
    status: "info"
  }
];

// Mock User State for the Prototype
export const USER_STATE = {
  name: "Alex",
  destination: "Tokyo, Japan",
  currentStage: "Pre-Departure", // Pre-Departure, Arrived, Settling In, Long-term
  moveDate: "2024-10-01",
  visaStatus: "Approved (Digital Nomad Visa)",
  housingStatus: "Searching (Shibuya/Setagaya)",
  budget: {
    currency: "JPY",
    maxRent: 150000,
    monthlyLiving: 300000
  },
  checklist: [
    { id: "1", task: "Apply for CoE (Certificate of Eligibility)", completed: true, category: "visa" },
    { id: "2", task: "Book flight to Narita/Haneda", completed: true, category: "lifestyle" },
    { id: "3", task: "Find temporary accommodation (1 month)", completed: false, category: "housing" },
    { id: "4", task: "Buy SIM card (Mobal/Sakura Mobile)", completed: false, category: "connectivity" },
    { id: "5", task: "Register address at Ward Office", completed: false, category: "visa" },
  ]
};
