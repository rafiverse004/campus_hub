import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  MessageSquare,
  Search,
  Share2,
  UserPlus,
  Users,
} from "lucide-react";
import heroAsset from "@/assets/hero.jpg.asset.json";
import { Logo } from "@/components/campus/Logo";
import { SkillChip } from "@/components/campus/SkillChip";
import { StatusBadge } from "@/components/campus/StatusBadge";
import { StudentAvatar } from "@/components/campus/StudentAvatar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { platformStats } from "@/data/admin";
import { SKILLS, UNIVERSITY } from "@/data/constants";
import { students } from "@/data/students";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CampusHub — Discover Skills and Connect with Eastern University Students" },
      {
        name: "description",
        content:
          "Find talented students across Eastern University, share what you know, learn something new and build meaningful academic connections.",
      },
      { property: "og:title", content: "CampusHub — Discover Skills. Connect with Students. Grow Together." },
      {
        property: "og:description",
        content:
          "The student skill discovery platform for Eastern University: find peers by skill, connect and learn together.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const NAV = [
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
  { label: "FAQs", href: "#faqs" },
];

const STATS = [
  { label: "Registered Students", value: platformStats.registeredStudents.toLocaleString("en-US") + "+" },
  { label: "Available Skills", value: String(SKILLS.length) },
  { label: "Connections Made", value: platformStats.connectionsMade.toLocaleString("en-US") + "+" },
];

const FEATURES = [
  {
    icon: Search,
    title: "Discover Students",
    text: "Browse the student directory and filter by skill, department or semester to find the right person.",
  },
  {
    icon: Share2,
    title: "Share Your Skills",
    text: "List what you can teach with your proficiency level so classmates know when to reach out.",
  },
  {
    icon: UserPlus,
    title: "Connect with Peers",
    text: "Send a connection request, and start working together once it is accepted.",
  },
  {
    icon: BookOpen,
    title: "Learn Together",
    text: "Tell others what you want to learn and get matched with students who can help.",
  },
  {
    icon: MessageSquare,
    title: "Private Messaging",
    text: "Chat one-to-one with your connections to plan study sessions and share notes.",
  },
];

const STEPS = [
  {
    title: "Create Your Profile",
    text: "Register with your student ID, choose your department and semester, and add the skills you teach and want to learn.",
  },
  {
    title: "Discover Students",
    text: "Search the directory or check your recommendations to find students whose skills match yours.",
  },
  {
    title: "Connect and Learn",
    text: "Send a request, start a conversation and learn from one another.",
  },
];

const FAQS = [
  {
    q: "Who can join CampusHub?",
    a: `CampusHub is only for current students of ${UNIVERSITY}. You register with your 9-digit student ID.`,
  },
  {
    q: "Is CampusHub free to use?",
    a: "Yes. Students share their time and knowledge with each other; there is nothing to pay for.",
  },
  {
    q: "Can other students see my student ID or email?",
    a: "No. Your public profile shows your name, department, semester, availability, bio and skills. Your student ID and email stay private.",
  },
  {
    q: "Who can send me messages?",
    a: "Only students you are connected with. Someone has to send a connection request and you have to accept it first.",
  },
  {
    q: "Can I list the same skill to teach and to learn?",
    a: "Yes. You might be able to teach the basics of a skill while still wanting to learn its advanced parts.",
  },
];

function LandingPage() {
  const previewStudents = students.filter((s) =>
    ["nusrat-jahan", "mahmudul-hasan", "tasnim-rahman"].includes(s.id),
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="CampusHub home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost">
              <Link to="/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link to="/register">Join Now</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="bg-surface">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-secondary-foreground">
                <GraduationCap className="size-3.5" /> For {UNIVERSITY} students
              </p>
              <h1 className="mt-5 text-4xl leading-[1.12] font-extrabold sm:text-[2.75rem]">
                <span className="sm:block">Discover Skills. </span>
                <span className="sm:block">Connect with Students. </span>
                <span className="text-primary sm:block">Grow Together.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
                Find talented students across your university, share what you know, learn something
                new, and build meaningful academic connections.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/register">
                    Join CampusHub <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#features">Explore Features</a>
                </Button>
              </div>
            </div>
            <img
              src={heroAsset.url}
              alt="Four students working together around a table with a laptop, a tablet and books"
              width={1472}
              height={1104}
              fetchPriority="high"
              className="w-full rounded-2xl border border-border"
            />
          </div>
        </section>

        {/* Statistics */}
        <section className="border-y border-border bg-background" aria-label="CampusHub in numbers">
          <dl className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-border px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
            {STATS.map((stat) => (
              <div key={stat.label} className="py-7 text-center">
                <dd className="font-display text-3xl font-bold text-primary">{stat.value}</dd>
                <dt className="mt-1 text-sm text-muted-foreground">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        {/* Website preview */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <SectionHeading
            eyebrow="Preview"
            title="A student directory built around skills"
            text="See who can teach what, check their availability and send a connection request in one click."
          />
          <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card shadow-(--shadow-lift)">
            <div className="flex items-center gap-2 border-b border-border bg-muted px-4 py-3">
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="ml-3 truncate rounded-md bg-card px-3 py-1 text-xs text-muted-foreground">
                campushub / discover
              </span>
            </div>
            <div className="bg-surface p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border border-input bg-card px-3 text-sm text-muted-foreground">
                  <Search className="size-4 shrink-0" />
                  <span className="truncate">Search by student name</span>
                </div>
                {["Skill", "Department", "Semester"].map((f) => (
                  <span
                    key={f}
                    className="hidden h-9 items-center rounded-md border border-input bg-card px-3 text-sm text-muted-foreground sm:flex"
                  >
                    {f}
                  </span>
                ))}
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {previewStudents.map((s) => (
                  <div key={s.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center gap-3">
                      <StudentAvatar src={s.avatar} name={s.name} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{s.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {s.department} · Semester {s.semester}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={s.availability} className="mt-3" />
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {s.teach.slice(0, 2).map((t) => (
                        <SkillChip key={t.skill} skill={t.skill} />
                      ))}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs font-medium">
                      <span className="rounded-md border border-input py-1.5">View Profile</span>
                      <span className="rounded-md bg-primary py-1.5 text-primary-foreground">
                        Connect
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-16 bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <SectionHeading
              eyebrow="Features"
              title="Everything you need to learn from each other"
              text="CampusHub keeps things simple: find a student, connect, and start talking."
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="rounded-xl border border-border bg-card p-6 shadow-(--shadow-card) transition-shadow hover:shadow-(--shadow-lift)"
                >
                  <span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-primary">
                    <f.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <SectionHeading eyebrow="How It Works" title="Three simple steps" />
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-border bg-card p-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary font-display text-base font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* About */}
        <section id="about" className="scroll-mt-16 border-y border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
            <div>
              <p className="text-sm font-semibold text-primary">About</p>
              <h2 className="mt-2 text-3xl font-bold">Made for the {UNIVERSITY} community</h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Every department has students who are great at something: writing a paper, cleaning
                a data set, designing a poster, solving a contest problem. CampusHub makes those
                skills visible so that help is always one message away.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                The platform is open only to {UNIVERSITY} students, and your student ID and email
                are never shown on your public profile.
              </p>
            </div>
            <ul className="grid content-start gap-3 sm:grid-cols-2">
              {SKILLS.map((skill) => (
                <li
                  key={skill}
                  className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-medium"
                >
                  <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                  <span className="min-w-0">{skill}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQs */}
        <section id="faqs" className="mx-auto max-w-3xl scroll-mt-16 px-4 py-16 sm:px-6 lg:py-20">
          <SectionHeading eyebrow="FAQs" title="Frequently asked questions" />
          <Accordion type="single" collapsible className="mt-8">
            {FAQS.map((faq) => (
              <AccordionItem key={faq.q} value={faq.q}>
                <AccordionTrigger className="text-left text-base font-medium">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Call to action */}
        <section className="px-4 pb-16 sm:px-6 lg:pb-20">
          <div className="mx-auto flex max-w-6xl flex-col items-center rounded-2xl bg-navy px-6 py-14 text-center text-navy-foreground">
            <Users className="size-9 opacity-80" />
            <h2 className="mt-4 max-w-2xl text-3xl font-bold">
              Your next study partner is already on campus
            </h2>
            <p className="mt-3 max-w-xl text-base opacity-80">
              Join CampusHub, add your skills and start connecting with {UNIVERSITY} students today.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link to="/register">Join CampusHub</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"
              >
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1.5fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              The student skill discovery platform for {UNIVERSITY}.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><a href="#about" className="hover:text-primary">About</a></li>
              <li><a href="#features" className="hover:text-primary">Features</a></li>
              <li><a href="#faqs" className="hover:text-primary">FAQs</a></li>
              <li><Link to="/admin" className="hover:text-primary">Admin</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Contact</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>support@campushub.example</li>
              <li>+880 1XXX-XXXXXX</li>
              <li>Student Affairs Office, {UNIVERSITY}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-muted-foreground sm:px-6">
            © 2026 CampusHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold text-primary">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold">{title}</h2>
      {text ? <p className="mt-3 text-base text-muted-foreground">{text}</p> : null}
    </div>
  );
}
