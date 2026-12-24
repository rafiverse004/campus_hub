import type { SkillEntry, Student } from "@/data/types";

/**
 * How well a student matches me: one point for each skill they teach that I want
 * to learn, and one for each skill they want to learn that I can teach.
 */
export function matchScore(student: Student, myTeach: SkillEntry[], myLearn: SkillEntry[]): number {
  const iLearn = new Set(myLearn.map((s) => s.skill));
  const iTeach = new Set(myTeach.map((s) => s.skill));
  const theyTeach = student.teach.filter((s) => iLearn.has(s.skill)).length;
  const theyLearn = student.learn.filter((s) => iTeach.has(s.skill)).length;
  return theyTeach + theyLearn;
}

/** Students with at least one matching skill, best match first. */
export function recommendStudents(
  candidates: Student[],
  myTeach: SkillEntry[],
  myLearn: SkillEntry[],
): Student[] {
  return candidates
    .map((student) => ({ student, score: matchScore(student, myTeach, myLearn) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.student);
}
