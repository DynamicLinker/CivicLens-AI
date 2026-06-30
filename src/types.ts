export type IssueType =
  | 'Pothole'
  | 'Broken Streetlight'
  | 'Water Leakage'
  | 'Garbage Overflow'
  | 'Damaged Footpath'
  | 'Other';

export type PriorityType = 'Low' | 'Medium' | 'High' | 'Critical';

export type IssueStatus = 'Pending' | 'In Progress' | 'Resolved';

export interface CivicIssue {
  id: string;
  type: IssueType;
  severity: number; // 1-10
  aiDescription: string;
  userDescription?: string;
  priority: PriorityType;
  confidence?: number; // 0-100
  suggestedAction?: string;
  imageUrl?: string; // base64 or placeholder URL
  status: IssueStatus;
  createdAt: string;
  upvotes: number;
  lat: number; // 0 - 100 representing percentage on grid
  lng: number; // 0 - 100 representing percentage on grid
  locationName: string;
  reporterName: string;

  // Pipeline output extensions
  isValid?: boolean;
  validationReason?: string;
  isCluster?: boolean;
  clusterSize?: number;
  clusterType?: string;
  escalationNeeded?: boolean;
  clusterMessage?: string;
  urgencyScore?: number;
  urgencyLabel?: string;
  estimatedFixDays?: number;
  scoreBreakdown?: {
    severity_weight: number;
    cluster_weight: number;
    danger_weight: number;
    time_weight: number;
  };
  reportTitle?: string;
  formalDescription?: string;
  escalationLevel?: string;
  reportId?: string;
}

export interface Reporter {
  id: string;
  name: string;
  avatarUrl: string;
  score: number;
  reportsSubmitted: number;
  reportsResolved: number;
  badges: {
    name: string;
    icon: string;
    color: string;
  }[];
  rank: number;
}
