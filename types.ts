
export interface Subject {
  id?: number;
  name: string;
  credits: number;
  semester: number;
  color: string;
  icon: string;
  average?: number;
}

export interface Evaluation {
  id?: number;
  subject_id: number;
  name: string;
  grade: number;
  coefficient: number;
  date: string;
  type: string;
}

export interface Task {
  id?: number;
  title: string;
  completed: boolean;
  priority: 1 | 2 | 3;
  category: 'menage' | 'courses' | 'cuisine' | 'sport' | 'projets' | 'general';
}

export interface CalendarEvent {
  id?: number;
  title: string;
  date: string;
  time?: string;
  category: 'ecole' | 'personnel' | 'maison' | 'general';
  description?: string;
}

export interface TimetableBlock {
  id?: number;
  day_of_week: number; // 0=Sunday, 1=Monday...
  start_time: string; // "08:00"
  end_time: string;
  subject_name: string;
  professor?: string;
  location?: string;
}

export interface Course {
  id?: number;
  subject_id: number;
  title: string;
  color?: string;
  icon?: string;
}

export interface CourseContent {
  id?: number;
  course_id: number;
  category: string;
  title: string;
  content: string;
  isPDF: boolean;
}

export interface AIBanner {
  type: 'warning' | 'success' | 'info' | 'danger';
  title: string;
  message: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isTyping?: boolean;
  banner?: AIBanner;
}

export type ViewSection = 'dashboard' | 'school' | 'timetable' | 'home' | 'calendar' | 'courses' | 'settings' | 'performance';

// --- RULES FOR SAINT JEAN CONTEXT ---
export interface AcademicRules {
  passingGrade: number; // 10
  eliminationGrade: number; // 6
  creditsRequired: number; // 30 per semester
}

export interface AcademicSnapshot {
  averages: { subject: string; average: number; semester: number }[];
  globalAverage: number;
  creditsValidated: number;
  riskSubjects: string[]; // Subjects with grade < eliminationGrade
}

export interface AppContextState {
  currentDate: string;
  rules: AcademicRules;
  snapshot: AcademicSnapshot;
  lists: {
    tasks: Partial<Task>[];
    events: Partial<CalendarEvent>[];
  }
}

export interface AIAction {
  type: string;
  payload: any;
}

export interface AIResponse {
  reply: string;
  action?: AIAction | AIAction[];
  banner?: AIBanner;
}
