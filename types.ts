
export interface ATSIssue {
  message: string;
  severity: 'high' | 'medium' | 'low';
  type: 'formatting' | 'keyword' | 'content' | 'structure';
}

export interface ResumeAnalysis {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  skills: {
    technical: string[];
    soft: string[];
  };
  recommendations: string[];
  optimizedResume: string;
  atsCompatibility: {
    score: number;
    issues: ATSIssue[];
  };
}

export interface SavedAnalysis {
  id: string;
  date: string;
  label: string;
  analysis: ResumeAnalysis;
}

export enum AppState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  RESULT = 'RESULT',
  ERROR = 'ERROR',
  ABOUT = 'ABOUT',
  HISTORY = 'HISTORY'
}

export type AppView = 'analyzer' | 'about' | 'history';
