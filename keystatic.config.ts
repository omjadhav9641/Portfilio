import { config, fields, collection, singleton } from "@keystatic/core";

const isProd = process.env.NODE_ENV === "production";
const githubRepo = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO?.trim();
const useGithubStorage = Boolean(isProd && githubRepo && githubRepo.includes("/"));

export default config({
  storage: useGithubStorage
    ? {
        kind: "github",
        repo: githubRepo as `${string}/${string}`,
      }
    : {
        kind: "local",
      },
  ui: {
    brand: {
      name: "Om Jadhav CMS",
    },
  },
  singletons: {
    profile: singleton({
      label: "Profile",
      path: "content/profile",
      format: { data: "json" },
      schema: {
        name: fields.text({ label: "Full Name" }),
        shortName: fields.text({
          label: "Brand Display Name",
          defaultValue: "Om Jadhav",
        }),
        monogram: fields.text({
          label: "Brand Monogram",
          defaultValue: "OJ",
        }),
        brandTagline: fields.text({
          label: "Brand Subtitle (md+)",
          defaultValue: "Full Stack · AI",
        }),
        title: fields.text({ label: "Headline Title" }),
        rolePhrases: fields.array(fields.text({ label: "Role Phrase" }), {
          label: "Hero Role Rotator Phrases (3)",
          itemLabel: (props) => props.value || "Phrase",
        }),
        availabilityLabel: fields.text({
          label: "Availability Pill",
          defaultValue: "Open to SDE Intern / Full Stack roles",
        }),
        location: fields.text({ label: "Public Location (city/state only)" }),
        intro: fields.text({
          label: "Hero Intro (2 sentences)",
          multiline: true,
        }),
        aboutSummary: fields.text({
          label: "About Overview",
          multiline: true,
        }),
        careerGoal: fields.text({
          label: "Career Goal",
          multiline: true,
        }),
        interests: fields.array(fields.text({ label: "Interest" }), {
          label: "Engineering Interests",
          itemLabel: (props) => props.value || "Interest",
        }),
        campusRoleTitle: fields.text({ label: "Campus Role Title" }),
        campusRoleOrg: fields.text({ label: "Campus Role Organization" }),
        campusRolePeriod: fields.text({ label: "Campus Role Period" }),
        campusRoleSummary: fields.text({
          label: "Campus Role Summary",
          multiline: true,
        }),
        email: fields.text({ label: "Public Email" }),
        github: fields.text({ label: "GitHub URL" }),
        linkedin: fields.text({ label: "LinkedIn URL" }),
        siteUrl: fields.text({ label: "Production Site URL (optional)" }),
        resume: fields.file({
          label: "Resume PDF",
          directory: "public",
          publicPath: "/",
        }),
      },
    }),
  },
  collections: {
    stats: collection({
      label: "Stats Strip",
      slugField: "label",
      path: "content/stats/*",
      format: { data: "json" },
      schema: {
        label: fields.slug({ name: { label: "Stat Label" } }),
        prefix: fields.text({ label: "Prefix (optional)" }),
        value: fields.number({ label: "Numeric Target Value" }),
        decimals: fields.integer({
          label: "Decimal Places",
          defaultValue: 0,
        }),
        suffix: fields.text({ label: "Suffix (optional)" }),
        detail: fields.text({ label: "Sub-detail (optional)" }),
        order: fields.integer({
          label: "Display Order",
          defaultValue: 1,
        }),
      },
    }),
    education: collection({
      label: "Education",
      slugField: "degree",
      path: "content/education/*",
      format: { data: "json" },
      schema: {
        degree: fields.slug({
          name: { label: "Degree / Examination" },
        }),
        institution: fields.text({ label: "Institution" }),
        period: fields.text({ label: "Duration / Year" }),
        score: fields.text({ label: "CGPA / Percentage" }),
        order: fields.integer({
          label: "Display Order",
          defaultValue: 1,
        }),
      },
    }),
    skills: collection({
      label: "Skills",
      slugField: "category",
      path: "content/skills/*",
      format: { data: "json" },
      schema: {
        category: fields.slug({
          name: { label: "Category Name" },
        }),
        order: fields.integer({
          label: "Display Order",
          defaultValue: 1,
        }),
        items: fields.array(fields.text({ label: "Skill" }), {
          label: "Skills",
          itemLabel: (props) => props.value || "Skill",
        }),
      },
    }),
    projects: collection({
      label: "Projects",
      slugField: "title",
      path: "content/projects/*",
      format: { data: "json" },
      schema: {
        title: fields.slug({
          name: { label: "Project Title" },
        }),
        period: fields.text({ label: "Timeline / Tag (optional)" }),
        summary: fields.text({
          label: "Summary",
          multiline: true,
        }),
        categories: fields.array(
          fields.select({
            label: "Category",
            options: [
              { label: "Full Stack", value: "Full Stack" },
              { label: "AI & ML", value: "AI & ML" },
              { label: "Systems", value: "Systems" },
              { label: "DevOps", value: "DevOps" },
            ],
            defaultValue: "Full Stack",
          }),
          {
            label: "Project Categories",
          }
        ),
        tech: fields.array(fields.text({ label: "Technology" }), {
          label: "Tech Stack",
          itemLabel: (props) => props.value || "Tech",
        }),
        features: fields.array(fields.text({ label: "Feature" }), {
          label: "Key Features",
          itemLabel: (props) => props.value || "Feature",
        }),
        role: fields.text({
          label: "Role & Contribution",
          multiline: true,
        }),
        github: fields.text({ label: "GitHub URL (optional)" }),
        live: fields.text({ label: "Live URL (optional)" }),
        images: fields.array(
          fields.image({
            label: "Screenshot",
            directory: "public/projects",
            publicPath: "/projects/",
          }),
          {
            label: "Screenshots",
          }
        ),
        order: fields.integer({
          label: "Display Order",
          defaultValue: 1,
        }),
      },
    }),
    experience: collection({
      label: "Experience",
      slugField: "organization",
      path: "content/experience/*",
      format: { data: "json" },
      schema: {
        organization: fields.slug({
          name: { label: "Organization" },
        }),
        role: fields.text({ label: "Role Title" }),
        type: fields.select({
          label: "Type",
          options: [
            { label: "Internship", value: "Internship" },
            { label: "Campus Role", value: "Campus Role" },
          ],
          defaultValue: "Internship",
        }),
        period: fields.text({ label: "Dates" }),
        location: fields.text({ label: "Location / Mode (optional)" }),
        summary: fields.text({
          label: "Summary",
          multiline: true,
        }),
        highlights: fields.array(fields.text({ label: "Highlight" }), {
          label: "Responsibilities & Impact",
          itemLabel: (props) => props.value || "Highlight",
        }),
        tech: fields.array(fields.text({ label: "Technology" }), {
          label: "Technologies",
          itemLabel: (props) => props.value || "Tech",
        }),
        order: fields.integer({
          label: "Display Order",
          defaultValue: 1,
        }),
        published: fields.checkbox({
          label: "Publish on portfolio",
          defaultValue: true,
        }),
      },
    }),
    achievements: collection({
      label: "Achievements",
      slugField: "title",
      path: "content/achievements/*",
      format: { data: "json" },
      schema: {
        title: fields.slug({
          name: { label: "Achievement Title" },
        }),
        organization: fields.text({ label: "Event / Organization (optional)" }),
        detail: fields.text({ label: "Detail / Period (optional)" }),
        order: fields.integer({
          label: "Display Order",
          defaultValue: 1,
        }),
      },
    }),
    certificates: collection({
      label: "Certifications",
      slugField: "title",
      path: "content/certificates/*",
      format: { data: "json" },
      schema: {
        title: fields.slug({
          name: { label: "Certificate Title" },
        }),
        issuer: fields.text({ label: "Issuer" }),
        date: fields.text({ label: "Date (optional)" }),
        file: fields.file({
          label: "Certificate File (PDF or Image, optional)",
          directory: "public/certificates",
          publicPath: "/certificates/",
        }),
        verifyUrl: fields.text({ label: "Verification URL (optional)" }),
        order: fields.integer({
          label: "Display Order",
          defaultValue: 1,
        }),
      },
    }),
  },
});
