export type UserRole = "employee" | "manager" | "second_manager" | "hrbp" | "admin";

export type FormStatus =
  | "not_started"
  | "in_progress"
  | "pending_manager"
  | "pending_hrbp"
  | "pending_signature"
  | "completed";

export type ObjectiveStatus = "not_started" | "in_progress" | "completed" | "cancelled";

export interface AppUser {
  id: string;
  employee_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  title: string | null;
  department: string | null;
  location: string | null;
  business_phone: string | null;
  address_line1: string | null;
  city: string | null;
  role: UserRole;
  manager_id: string | null;
  second_manager_id: string | null;
  hrbp_id: string | null;
  is_active: boolean;
}

export interface PerformanceForm {
  id: string;
  template_id: string;
  subject_user_id: string;
  manager_id: string | null;
  second_manager_id: string | null;
  hrbp_id: string | null;
  status: FormStatus;
  review_start_date: string | null;
  review_due_date: string | null;
  form_end_date: string | null;
  final_score: number | null;
}

export interface Objective {
  id: string;
  form_id: string;
  category: string;
  sub_category: string | null;
  objective_name: string;
  metric: string | null;
  weight: number;
  start_date: string | null;
  due_date: string | null;
  status: ObjectiveStatus;
  measure: string | null;
  goal_baseline: number | null;
  achievement_actual: number | null;
  score: number | null;
}

export const ACHIEVEMENT_SCALE = [
  { score: 1, label: "Below Expectation" },
  { score: 2, label: "Need to Develop" },
  { score: 3, label: "Meet Expectation" },
  { score: 4, label: "Exceed Expectation" },
] as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  employee: "İşçi",
  manager: "Rəhbər",
  second_manager: "2-ci Rəhbər",
  hrbp: "HRBP",
  admin: "Admin",
};

export const FORM_STATUS_LABELS: Record<FormStatus, string> = {
  not_started: "Başlanmayıb",
  in_progress: "Davam edir",
  pending_manager: "Rəhbərin təsdiqini gözləyir",
  pending_hrbp: "HRBP təsdiqini gözləyir",
  pending_signature: "İmza gözlənilir",
  completed: "Tamamlanıb",
};
