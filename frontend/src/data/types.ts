// Shapes shared by the mock data, the store and the pages.
// They mirror what the future PHP + MySQL API is expected to return as JSON.

export type Availability = "Available" | "Busy" | "Unavailable";
export type Level = "Beginner" | "Intermediate" | "Advanced";
export type SkillSection = "teach" | "learn";
export type Relation = "connected" | "incoming" | "outgoing";

export interface SkillEntry {
  skill: string;
  level: Level;
}

/** Public student profile. Student ID and email are deliberately absent. */
export interface Student {
  id: string;
  name: string;
  department: string;
  semester: number;
  availability: Availability;
  bio: string;
  teach: SkillEntry[];
  learn: SkillEntry[];
  github?: string;
  avatar: string;
}

/** The signed-in student's own account, including private fields. */
export interface MyProfile {
  name: string;
  studentId: string;
  email: string;
  department: string;
  semester: number;
  availability: Availability;
  bio: string;
  github: string;
  avatar: string;
}

export interface Message {
  id: string;
  from: "me" | "them";
  text: string;
  time: string;
}

export type NotificationType = "request" | "accepted" | "message";

export interface AppNotification {
  id: string;
  type: NotificationType;
  studentId: string;
  time: string;
  read: boolean;
}
