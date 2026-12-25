import type { Availability, Level, Student } from "@/data/types";

/** The shape returned by students/discover.php. */
export interface DiscoverResponse {
  success: boolean;
  students: {
    user_id: number;
    full_name: string;
    profile_picture: string | null;
    department_name: string;
    semester: number;
    bio: string | null;
    github_link: string | null;
    availability: Availability;
    skills: {
      skill_name: string;
      skill_type: "Can Teach" | "Want to Learn";
      proficiency: Level;
    }[];
  }[];
}

export function toStudent(s: DiscoverResponse["students"][number]): Student {
  const skillsOfType = (type: "Can Teach" | "Want to Learn") =>
    s.skills
      .filter((item) => item.skill_type === type)
      .map((item) => ({ skill: item.skill_name, level: item.proficiency }));

  return {
    id: String(s.user_id),
    name: s.full_name,
    department: s.department_name,
    semester: Number(s.semester),
    availability: s.availability,
    bio: s.bio ?? "",
    ...(s.github_link ? { github: s.github_link } : {}),
    avatar: s.profile_picture ?? "",
    teach: skillsOfType("Can Teach"),
    learn: skillsOfType("Want to Learn"),
  };
}
