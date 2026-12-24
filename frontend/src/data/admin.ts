import { students } from "./students";

export type AccountStatus = "Active" | "Suspended";

export interface AdminStudentRow {
  id: string;
  name: string;
  avatar: string;
  studentId: string;
  email: string;
  department: string;
  semester: number;
  joined: string;
  status: AccountStatus;
}

const JOINED = [
  "18 Dec 2026", "17 Dec 2026", "15 Dec 2026", "12 Dec 2026", "9 Dec 2026", "4 Dec 2026",
  "28 Nov 2026", "21 Nov 2026", "16 Nov 2026", "10 Nov 2026", "2 Nov 2026", "27 Oct 2026",
  "19 Oct 2026", "11 Oct 2026", "3 Oct 2026", "24 Sep 2026", "15 Sep 2026",
];

// Admin-only view of accounts: includes the private student ID and email.
export const adminStudents: AdminStudentRow[] = students.map((s, i) => ({
  id: s.id,
  name: s.name,
  avatar: s.avatar,
  studentId: `2214${String(100 + i * 37).padStart(5, "0")}`,
  email: `${s.id.replace("-", ".")}@student.easternuni.example`,
  department: s.department,
  semester: s.semester,
  joined: JOINED[i] ?? "September 2026",
  status: s.id === "dipto-roy" ? "Suspended" : "Active",
}));

export interface AdminReport {
  id: string;
  studentId: string;
  type: "Profile" | "Skill listing";
  reason: string;
  reportedBy: string;
  date: string;
}

export const adminReports: AdminReport[] = [
  { id: "r1", studentId: "zarif-alam", type: "Profile", reason: "Bio contains a link to an unrelated promotional page", reportedBy: "Priyanka Saha", date: "20 Dec 2026" },
  { id: "r2", studentId: "rakib-uddin", type: "Skill listing", reason: "Claims Advanced level but asks for payment to teach", reportedBy: "Maliha Sultana", date: "16 Dec 2026" },
  { id: "r3", studentId: "dipto-roy", type: "Profile", reason: "Profile picture is not a photo of the student", reportedBy: "Anika Tabassum", date: "8 Dec 2026" },
];

// Sample totals for the wider (fictional) platform, shown on the landing page and admin overview.
export const platformStats = {
  registeredStudents: 2480,
  activeStudents: 1912,
  connectionsMade: 6350,
};
