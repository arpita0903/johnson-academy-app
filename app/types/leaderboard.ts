export type LeaderboardScope = "class" | "branch" | "instrument" | "overall";

export interface LeaderboardClassOption {
  classId: string;
  className: string;
}

export interface LeaderboardBranchOption {
  branch: string;
  branchName: string;
}

export interface LeaderboardRow {
  rank: number;
  studentId: string;
  studentName: string;
  profilePicture: string | null;
  classId: string;
  className: string;
  branch: string;
  branchName: string;
  instrument: string;
  totalScore: number;
  averageScore: number;
  month: string;
  monthLabel: string;
  isCurrentUser: boolean;
}

export interface LeaderboardMonthOption {
  month: string;
  label: string;
}

export interface StudentLeaderboard {
  scope: LeaderboardScope;
  scopeLabel: string;
  scoreBasis: "monthly-total";
  month: string;
  monthLabel: string;
  options: {
    classes: LeaderboardClassOption[];
    branches: LeaderboardBranchOption[];
    instruments: string[];
    months: LeaderboardMonthOption[];
  };
  selected: {
    classId: string | null;
    className: string | null;
    branch: string | null;
    branchName: string | null;
    instrument: string | null;
    month: string;
  };
  viewer: {
    rank: number | null;
    totalScore: number | null;
    averageScore: number | null;
    month: string | null;
    monthLabel: string | null;
  };
  results: LeaderboardRow[];
  totalResults: number;
  shownResults: number;
  truncated: boolean;
}

export interface LeaderboardParams {
  scope: LeaderboardScope;
  classId?: string;
  branch?: string;
  instrument?: string;
  month?: string;
}
