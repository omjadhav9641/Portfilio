import fs from "node:fs";
import path from "node:path";
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../keystatic.config";

export interface StatContent {
  id: string;
  label: string;
  prefix: string;
  value: number;
  decimals: number;
  suffix: string;
  detail: string;
  order: number;
}

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  period: string;
  score: string;
  order: number;
}

export interface ProfileContent {
  name: string;
  firstName: string;
  shortName: string;
  monogram: string;
  brandTagline: string;
  title: string;
  rolePhrases: string[];
  availabilityLabel: string;
  location: string;
  intro: string;
  aboutSummary: string;
  careerGoal: string;
  interests: string[];
  campusRoleTitle: string;
  campusRoleOrg: string;
  campusRolePeriod: string;
  campusRoleSummary: string;
  email: string;
  github: string;
  linkedin: string;
  siteUrl: string;
  resumeUrl: string;
  education: EducationEntry[];
}

export interface SkillCategoryContent {
  id: string;
  category: string;
  order: number;
  items: string[];
}

export type ProjectCategory = "Full Stack" | "AI & ML" | "Systems" | "DevOps";

export interface ProjectContent {
  id: string;
  title: string;
  period: string;
  summary: string;
  categories: ProjectCategory[];
  tech: string[];
  features: string[];
  role: string;
  github: string;
  live: string;
  images: string[];
  order: number;
}

export interface ExperienceContent {
  id: string;
  organization: string;
  role: string;
  type: "Internship" | "Campus Role";
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  tech: string[];
  order: number;
}

export interface AchievementContent {
  id: string;
  title: string;
  organization: string;
  detail: string;
  order: number;
}

export interface CertificateContent {
  id: string;
  title: string;
  issuer: string;
  date: string;
  fileUrl: string;
  fileType: "image" | "pdf";
  verifyUrl: string;
  order: number;
}

export interface PortfolioContent {
  profile: ProfileContent;
  stats: StatContent[];
  skills: SkillCategoryContent[];
  projects: ProjectContent[];
  experience: ExperienceContent[];
  achievements: AchievementContent[];
  certificates: CertificateContent[];
}

function getReader() {
  return createReader(process.cwd(), keystaticConfig);
}

function detectResumeUrl(configuredResume: string | null | undefined): string {
  if (configuredResume && configuredResume.trim()) {
    return configuredResume.trim();
  }
  const fallbackPath = path.join(process.cwd(), "public", "resume.pdf");
  if (fs.existsSync(fallbackPath)) {
    return "/resume.pdf";
  }
  return "";
}

function inferFileType(fileUrl: string): "image" | "pdf" {
  return fileUrl.toLowerCase().endsWith(".pdf") ? "pdf" : "image";
}

export async function getPortfolioContent(): Promise<PortfolioContent> {
  const reader = getReader();

  const [
    rawProfile,
    rawStats,
    rawEducation,
    rawSkills,
    rawProjects,
    rawExperience,
    rawAchievements,
    rawCertificates,
  ] = await Promise.all([
    reader.singletons.profile.read(),
    reader.collections.stats.all(),
    reader.collections.education.all(),
    reader.collections.skills.all(),
    reader.collections.projects.all(),
    reader.collections.experience.all(),
    reader.collections.achievements.all(),
    reader.collections.certificates.all(),
  ]);

  const fullName = rawProfile?.name?.trim() || "Om Ashok Jadhav";
  const firstName = fullName.split(/\s+/)[0] || "Om";

  const education: EducationEntry[] = rawEducation
    .map((entry) => ({
      id: entry.slug,
      degree: entry.entry.degree?.trim() || entry.slug,
      institution: entry.entry.institution?.trim() || "",
      period: entry.entry.period?.trim() || "",
      score: entry.entry.score?.trim() || "",
      order: entry.entry.order ?? 99,
    }))
    .filter((edu) => Boolean(edu.degree && edu.institution))
    .sort((a, b) => a.order - b.order);

  const profile: ProfileContent = {
    name: fullName,
    firstName,
    shortName: rawProfile?.shortName?.trim() || "Om Jadhav",
    monogram: rawProfile?.monogram?.trim() || "OJ",
    brandTagline: rawProfile?.brandTagline?.trim() || "Full Stack · AI",
    title: rawProfile?.title?.trim() || "Software Developer | Full Stack | AI",
    rolePhrases: (rawProfile?.rolePhrases ?? []).filter(Boolean),
    availabilityLabel:
      rawProfile?.availabilityLabel?.trim() ||
      "Open to SDE Intern / Full Stack roles",
    location: rawProfile?.location?.trim() || "Maharashtra, India",
    intro: rawProfile?.intro?.trim() || "",
    aboutSummary: rawProfile?.aboutSummary?.trim() || "",
    careerGoal: rawProfile?.careerGoal?.trim() || "",
    interests: (rawProfile?.interests ?? []).filter(Boolean),
    campusRoleTitle: rawProfile?.campusRoleTitle?.trim() || "",
    campusRoleOrg: rawProfile?.campusRoleOrg?.trim() || "",
    campusRolePeriod: rawProfile?.campusRolePeriod?.trim() || "",
    campusRoleSummary: rawProfile?.campusRoleSummary?.trim() || "",
    email: rawProfile?.email?.trim() || "",
    github: rawProfile?.github?.trim() || "",
    linkedin: rawProfile?.linkedin?.trim() || "",
    siteUrl:
      rawProfile?.siteUrl?.trim() ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000",
    resumeUrl: detectResumeUrl(rawProfile?.resume),
    education,
  };

  const stats: StatContent[] = rawStats
    .map((entry) => ({
      id: entry.slug,
      label: entry.entry.label?.trim() || entry.slug,
      prefix: entry.entry.prefix ?? "",
      value: entry.entry.value ?? 0,
      decimals: entry.entry.decimals ?? 0,
      suffix: entry.entry.suffix ?? "",
      detail: entry.entry.detail?.trim() || "",
      order: entry.entry.order ?? 99,
    }))
    .filter((s) => Boolean(s.label))
    .sort((a, b) => a.order - b.order);

  const skills: SkillCategoryContent[] = rawSkills
    .map((entry) => ({
      id: entry.slug,
      category: entry.entry.category?.trim() || entry.slug,
      order: entry.entry.order ?? 99,
      items: (entry.entry.items ?? []).filter(Boolean),
    }))
    .filter((cat) => cat.items.length > 0)
    .sort((a, b) => a.order - b.order);

  const projects: ProjectContent[] = rawProjects
    .map((entry) => ({
      id: entry.slug,
      title: entry.entry.title?.trim() || entry.slug,
      period: entry.entry.period?.trim() || "",
      summary: entry.entry.summary?.trim() || "",
      categories: (entry.entry.categories ?? []) as ProjectCategory[],
      tech: (entry.entry.tech ?? []).filter(Boolean),
      features: (entry.entry.features ?? []).filter(Boolean),
      role: entry.entry.role?.trim() || "",
      github: entry.entry.github?.trim() || "",
      live: entry.entry.live?.trim() || "",
      images: (entry.entry.images ?? []).filter((img): img is string =>
        Boolean(img)
      ),
      order: entry.entry.order ?? 99,
    }))
    .sort((a, b) => a.order - b.order);

  const experience: ExperienceContent[] = rawExperience
    .filter(
      (entry) =>
        entry.entry.published !== false &&
        Boolean(entry.entry.role?.trim()) &&
        Boolean(entry.entry.organization?.trim())
    )
    .map((entry) => ({
      id: entry.slug,
      organization: entry.entry.organization?.trim() || entry.slug,
      role: entry.entry.role?.trim() || "",
      type: (entry.entry.type as "Internship" | "Campus Role") || "Internship",
      period: entry.entry.period?.trim() || "",
      location: entry.entry.location?.trim() || "",
      summary: entry.entry.summary?.trim() || "",
      highlights: (entry.entry.highlights ?? []).filter(Boolean),
      tech: (entry.entry.tech ?? []).filter(Boolean),
      order: entry.entry.order ?? 99,
    }))
    .sort((a, b) => a.order - b.order);

  const achievements: AchievementContent[] = rawAchievements
    .map((entry) => ({
      id: entry.slug,
      title: entry.entry.title?.trim() || entry.slug,
      organization: entry.entry.organization?.trim() || "",
      detail: entry.entry.detail?.trim() || "",
      order: entry.entry.order ?? 99,
    }))
    .filter((item) => Boolean(item.title))
    .sort((a, b) => a.order - b.order);

  const certificates: CertificateContent[] = rawCertificates
    .map((entry) => {
      const fileUrl = entry.entry.file?.trim() || "";
      return {
        id: entry.slug,
        title: entry.entry.title?.trim() || entry.slug,
        issuer: entry.entry.issuer?.trim() || "",
        date: entry.entry.date?.trim() || "",
        fileUrl,
        fileType: inferFileType(fileUrl),
        verifyUrl: entry.entry.verifyUrl?.trim() || "",
        order: entry.entry.order ?? 99,
      };
    })
    .filter((cert) => Boolean(cert.title))
    .sort((a, b) => a.order - b.order);

  return {
    profile,
    stats,
    skills,
    projects,
    experience,
    achievements,
    certificates,
  };
}
