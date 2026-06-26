export type IssueStatus = "Reported" | "In Progress" | "Resolved";

export type IssueCategory =
  | "Road Damage"
  | "Garbage"
  | "Water Leakage"
  | "Street Light"
  | "Public Safety"
  | "Other";

export type IssueCriticality = "Low" | "Medium" | "High" | "Critical";

export interface Comment {
  id: string;
  author: string;
  role: "citizen" | "admin";
  text: string;
  timestamp: string;
}

export interface IssuePoll {
  lowVotes: number;
  mediumVotes: number;
  highVotes: number;
  criticalVotes: number;
}

export interface Issue {
  id: string;
  reporterName: string;
  timestamp: string;
  description: string;
  location: string;
  beforeImage: string; // Base64 or Unsplash URL
  afterImage?: string; // Base64 or Unsplash URL
  status: IssueStatus;
  criticality: IssueCriticality;
  category: IssueCategory;
  reasoning?: string;
  resolutionNote?: string;
  resolvedAt?: string;
  comments?: Comment[];
  poll?: IssuePoll;
}

export type UserRole = "citizen" | "admin";

export interface CitizenStats {
  totalSubmitted: number;
  openIssues: number;
  resolvedIssues: number;
}

export interface AdminStats {
  totalIssues: number;
  criticalIssues: number;
  inProgressIssues: number;
  resolvedIssues: number;
}
