import { describe, expect, it } from "vitest";
import { isValidStudentId } from "@/lib/validation";
import { recommendStudents } from "@/lib/matching";
import type { Student } from "@/data/types";

describe("student ID", () => {
  it("accepts exactly 9 digits and nothing else", () => {
    expect(isValidStudentId("221400057")).toBe(true);
    expect(isValidStudentId("22140005")).toBe(false);
    expect(isValidStudentId("2214000570")).toBe(false);
    expect(isValidStudentId("22140005a")).toBe(false);
    expect(isValidStudentId("")).toBe(false);
  });
});

describe("recommended students", () => {
  const base = { department: "English", semester: 3, availability: "Available", bio: "", avatar: "" } as const;
  const students: Student[] = [
    { ...base, id: "none", name: "No Match", teach: [{ skill: "Video", level: "Beginner" }], learn: [] },
    { ...base, id: "one", name: "One Match", teach: [{ skill: "AI", level: "Advanced" }], learn: [] },
    {
      ...base,
      id: "two",
      name: "Two Matches",
      teach: [{ skill: "AI", level: "Advanced" }],
      learn: [{ skill: "Web", level: "Beginner" }],
    },
  ];

  it("lists only students with a matching skill, best match first", () => {
    const result = recommendStudents(
      students,
      [{ skill: "Web", level: "Advanced" }],
      [{ skill: "AI", level: "Beginner" }],
    );
    expect(result.map((s) => s.id)).toEqual(["two", "one"]);
  });
});
