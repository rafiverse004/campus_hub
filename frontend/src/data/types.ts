// Shapes shared by the store and the pages.
// The store builds them from the PHP API responses.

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
  userId?: string;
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

export interface MessagePreview {
  from: "me" | "them";
  text: string;
  time: string;
  /** Unix seconds, used to sort conversations. */
  at: number;
}

export type NotificationType = "request" | "accepted" | "message";

export interface AppNotification {
  id: string;
  type: NotificationType;
  /** The sentence stored by the backend. */
  text: string;
  time: string;
  read: boolean;
}
