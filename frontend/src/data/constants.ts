import type { Availability, Level } from "./types";

export const UNIVERSITY = "Eastern University";

export const SKILLS = [
  "Literature Review & Research",
  "Academic Writing & Paper Writing",
  "Data Analysis & Statistics",
  "Programming & Competitive Programming",
  "Web Development",
  "AI & Machine Learning",
  "Graphic Design & UI/UX",
  "Presentation & Public Speaking",
  "Video Editing & Content Creation",
  "Productivity & Office Tools",
] as const;

export const LEVELS: Level[] = ["Beginner", "Intermediate", "Advanced"];

export const AVAILABILITY: Availability[] = ["Available", "Busy", "Unavailable"];

export const DEPARTMENTS = [
  { id: 1, name: "CSE" },
  { id: 2, name: "EEE" },
  { id: 3, name: "BBA" },
  { id: 4, name: "English" },
  { id: 5, name: "Law" },
  { id: 6, name: "Civil" },
  { id: 7, name: "Pharmacy" },
] as const;

export const SEMESTERS = Array.from({ length: 12 }, (_, i) => i + 1);