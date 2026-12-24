import a1 from "@/assets/avatars/a1.jpg.asset.json";
import a2 from "@/assets/avatars/a2.jpg.asset.json";
import a3 from "@/assets/avatars/a3.jpg.asset.json";
import a4 from "@/assets/avatars/a4.jpg.asset.json";
import a5 from "@/assets/avatars/a5.jpg.asset.json";
import a6 from "@/assets/avatars/a6.jpg.asset.json";
import a7 from "@/assets/avatars/a7.jpg.asset.json";
import a8 from "@/assets/avatars/a8.jpg.asset.json";
import a9 from "@/assets/avatars/a9.jpg.asset.json";
import b1 from "@/assets/avatars/b1.jpg.asset.json";
import b2 from "@/assets/avatars/b2.jpg.asset.json";
import b3 from "@/assets/avatars/b3.jpg.asset.json";
import b4 from "@/assets/avatars/b4.jpg.asset.json";
import b5 from "@/assets/avatars/b5.jpg.asset.json";
import b6 from "@/assets/avatars/b6.jpg.asset.json";
import b7 from "@/assets/avatars/b7.jpg.asset.json";
import b8 from "@/assets/avatars/b8.jpg.asset.json";
import b9 from "@/assets/avatars/b9.jpg.asset.json";
import type { MyProfile, SkillEntry, Student } from "./types";

const CSE = "Computer Science & Engineering";
const EEE = "Electrical & Electronic Engineering";
const CIVIL = "Civil Engineering";
const BBA = "Business Administration";
const ENG = "English";
const LAW = "Law";
const ECO = "Economics";

const RESEARCH = "Literature Review & Research";
const WRITING = "Academic Writing & Paper Writing";
const DATA = "Data Analysis & Statistics";
const PROG = "Programming & Competitive Programming";
const WEB = "Web Development";
const AI = "AI & Machine Learning";
const DESIGN = "Graphic Design & UI/UX";
const SPEAKING = "Presentation & Public Speaking";
const VIDEO = "Video Editing & Content Creation";
const OFFICE = "Productivity & Office Tools";

// All people below are fictional and exist only to demonstrate the interface.
export const initialProfile: MyProfile = {
  name: "Tanvir Ahmed",
  studentId: "221400057",
  email: "tanvir.ahmed@student.easternuni.example",
  department: CSE,
  semester: 7,
  availability: "Available",
  bio: "Seventh-semester CSE student who enjoys building small web tools for campus clubs. Happy to help with front-end basics and looking for a study partner for machine learning.",
  github: "https://github.com/tanvir-ahmed-demo",
  avatar: b9.url,
};

export const initialTeach: SkillEntry[] = [
  { skill: WEB, level: "Advanced" },
  { skill: PROG, level: "Intermediate" },
];

export const initialLearn: SkillEntry[] = [
  { skill: AI, level: "Beginner" },
  { skill: DESIGN, level: "Beginner" },
  { skill: SPEAKING, level: "Intermediate" },
];

export const students: Student[] = [
  {
    id: "nusrat-jahan",
    name: "Nusrat Jahan",
    department: ENG,
    semester: 6,
    availability: "Available",
    bio: "I edit for the department journal and run a weekly writing circle. I can help you structure a paper and tighten your arguments.",
    teach: [
      { skill: WRITING, level: "Advanced" },
      { skill: RESEARCH, level: "Advanced" },
      { skill: SPEAKING, level: "Intermediate" },
    ],
    learn: [
      { skill: WEB, level: "Beginner" },
      { skill: DESIGN, level: "Beginner" },
    ],
    avatar: a1.url,
  },
  {
    id: "arif-hossain",
    name: "Arif Hossain",
    department: CSE,
    semester: 8,
    availability: "Busy",
    bio: "Competitive programmer and ICPC regional participant. I like explaining algorithms on a whiteboard until they finally click.",
    teach: [
      { skill: PROG, level: "Advanced" },
      { skill: AI, level: "Intermediate" },
    ],
    learn: [
      { skill: SPEAKING, level: "Beginner" },
      { skill: WEB, level: "Intermediate" },
    ],
    github: "https://github.com/arif-hossain-demo",
    avatar: a2.url,
  },
  {
    id: "sumaiya-akter",
    name: "Sumaiya Akter",
    department: LAW,
    semester: 5,
    availability: "Available",
    bio: "Moot court team member. I can coach you on speaking with confidence and building a case from sources.",
    teach: [
      { skill: SPEAKING, level: "Advanced" },
      { skill: RESEARCH, level: "Intermediate" },
    ],
    learn: [
      { skill: OFFICE, level: "Intermediate" },
      { skill: DATA, level: "Beginner" },
    ],
    avatar: a3.url,
  },
  {
    id: "imran-kabir",
    name: "Imran Kabir",
    department: EEE,
    semester: 9,
    availability: "Unavailable",
    bio: "Working on my final-year thesis on signal processing. I use Python and MATLAB daily and can share what I have learned.",
    teach: [
      { skill: DATA, level: "Advanced" },
      { skill: AI, level: "Intermediate" },
      { skill: RESEARCH, level: "Intermediate" },
    ],
    learn: [{ skill: WRITING, level: "Intermediate" }],
    github: "https://github.com/imran-kabir-demo",
    avatar: a4.url,
  },
  {
    id: "tasnim-rahman",
    name: "Tasnim Rahman",
    department: CIVIL,
    semester: 4,
    availability: "Available",
    bio: "I design posters and slide decks for most of our department events. Ask me about layout, colour and Figma.",
    teach: [
      { skill: DESIGN, level: "Advanced" },
      { skill: SPEAKING, level: "Intermediate" },
    ],
    learn: [
      { skill: WEB, level: "Beginner" },
      { skill: PROG, level: "Beginner" },
    ],
    avatar: a5.url,
  },
  {
    id: "sabbir-chowdhury",
    name: "Sabbir Chowdhury",
    department: BBA,
    semester: 7,
    availability: "Available",
    bio: "Marketing major who runs a small YouTube channel about student life. I can teach editing and spreadsheet tricks.",
    teach: [
      { skill: VIDEO, level: "Advanced" },
      { skill: OFFICE, level: "Advanced" },
    ],
    learn: [
      { skill: DATA, level: "Intermediate" },
      { skill: WEB, level: "Beginner" },
    ],
    avatar: a6.url,
  },
  {
    id: "farzana-islam",
    name: "Farzana Islam",
    department: ECO,
    semester: 10,
    availability: "Busy",
    bio: "Research assistant in the economics department. Comfortable with regression, survey data and SPSS.",
    teach: [
      { skill: DATA, level: "Advanced" },
      { skill: RESEARCH, level: "Advanced" },
      { skill: WRITING, level: "Intermediate" },
    ],
    learn: [{ skill: AI, level: "Beginner" }],
    avatar: a7.url,
  },
  {
    id: "mahmudul-hasan",
    name: "Mahmudul Hasan",
    department: CSE,
    semester: 11,
    availability: "Available",
    bio: "Machine learning thesis student. I have mentored two junior project teams and enjoy pairing on model training.",
    teach: [
      { skill: AI, level: "Advanced" },
      { skill: PROG, level: "Advanced" },
      { skill: DATA, level: "Intermediate" },
    ],
    learn: [
      { skill: DESIGN, level: "Beginner" },
      { skill: VIDEO, level: "Beginner" },
    ],
    github: "https://github.com/mahmudul-hasan-demo",
    avatar: a8.url,
  },
  {
    id: "maliha-sultana",
    name: "Maliha Sultana",
    department: LAW,
    semester: 2,
    availability: "Available",
    bio: "New on campus and keen to learn. I am organised with notes and happy to share my templates.",
    teach: [{ skill: OFFICE, level: "Intermediate" }],
    learn: [
      { skill: WEB, level: "Beginner" },
      { skill: WRITING, level: "Beginner" },
      { skill: SPEAKING, level: "Beginner" },
    ],
    avatar: a9.url,
  },
  {
    id: "rakib-uddin",
    name: "Rakib Uddin",
    department: CIVIL,
    semester: 6,
    availability: "Busy",
    bio: "I make short explainers for our structural analysis course and help classmates with lab reports.",
    teach: [
      { skill: VIDEO, level: "Intermediate" },
      { skill: OFFICE, level: "Advanced" },
    ],
    learn: [
      { skill: PROG, level: "Beginner" },
      { skill: DATA, level: "Beginner" },
    ],
    avatar: b1.url,
  },
  {
    id: "priyanka-saha",
    name: "Priyanka Saha",
    department: CSE,
    semester: 5,
    availability: "Available",
    bio: "Front-end enthusiast who loves clean interfaces. Currently learning React and helping with our club website.",
    teach: [
      { skill: DESIGN, level: "Intermediate" },
      { skill: WEB, level: "Intermediate" },
    ],
    learn: [
      { skill: PROG, level: "Intermediate" },
      { skill: AI, level: "Beginner" },
    ],
    github: "https://github.com/priyanka-saha-demo",
    avatar: b2.url,
  },
  {
    id: "shafin-karim",
    name: "Shafin Karim",
    department: EEE,
    semester: 8,
    availability: "Available",
    bio: "Robotics club lead. I want to build a dashboard for our line-follower project and need web help.",
    teach: [
      { skill: PROG, level: "Intermediate" },
      { skill: SPEAKING, level: "Advanced" },
    ],
    learn: [
      { skill: WEB, level: "Beginner" },
      { skill: AI, level: "Intermediate" },
    ],
    github: "https://github.com/shafin-karim-demo",
    avatar: b3.url,
  },
  {
    id: "anika-tabassum",
    name: "Anika Tabassum",
    department: BBA,
    semester: 3,
    availability: "Available",
    bio: "Debate club member and case competition finalist. I can help you prepare and deliver a pitch.",
    teach: [
      { skill: SPEAKING, level: "Advanced" },
      { skill: OFFICE, level: "Intermediate" },
    ],
    learn: [
      { skill: DESIGN, level: "Beginner" },
      { skill: DATA, level: "Beginner" },
    ],
    avatar: b4.url,
  },
  {
    id: "dipto-roy",
    name: "Dipto Roy",
    department: ENG,
    semester: 9,
    availability: "Unavailable",
    bio: "Writing my dissertation on postcolonial fiction. I am good with citations, reference managers and long reading lists.",
    teach: [
      { skill: RESEARCH, level: "Advanced" },
      { skill: WRITING, level: "Advanced" },
    ],
    learn: [{ skill: VIDEO, level: "Beginner" }],
    avatar: b5.url,
  },
  {
    id: "raisa-mahjabin",
    name: "Raisa Mahjabin",
    department: BBA,
    semester: 7,
    availability: "Busy",
    bio: "Finance concentration. I build financial models in Excel and enjoy turning messy data into clear charts.",
    teach: [
      { skill: OFFICE, level: "Advanced" },
      { skill: DATA, level: "Intermediate" },
    ],
    learn: [
      { skill: PROG, level: "Beginner" },
      { skill: SPEAKING, level: "Intermediate" },
    ],
    avatar: b6.url,
  },
  {
    id: "zarif-alam",
    name: "Zarif Alam",
    department: CSE,
    semester: 1,
    availability: "Available",
    bio: "First-semester student who has been editing gaming videos since school. Looking for seniors to guide me in programming.",
    teach: [{ skill: VIDEO, level: "Intermediate" }],
    learn: [
      { skill: PROG, level: "Beginner" },
      { skill: WEB, level: "Beginner" },
    ],
    github: "https://github.com/zarif-alam-demo",
    avatar: b7.url,
  },
  {
    id: "ishrat-nahar",
    name: "Ishrat Nahar",
    department: ENG,
    semester: 8,
    availability: "Available",
    bio: "I design the layout of our literary magazine and write for the campus newsletter.",
    teach: [
      { skill: DESIGN, level: "Advanced" },
      { skill: WRITING, level: "Intermediate" },
    ],
    learn: [
      { skill: VIDEO, level: "Beginner" },
      { skill: OFFICE, level: "Intermediate" },
    ],
    avatar: b8.url,
  },
];
