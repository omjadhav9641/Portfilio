import type { Metadata } from "next";
import { getPortfolioContent } from "@/lib/content";
import { PortfolioUIProvider } from "@/lib/portfolio-ui";
import { LiquidNav } from "@/components/LiquidNav";
import { CommandPalette } from "@/components/CommandPalette";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Skills } from "@/components/Skills";
import { Projects } from "@/components/Projects";
import { Experience } from "@/components/Experience";
import { Certifications } from "@/components/Certifications";
import { Education } from "@/components/Education";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPortfolioContent();
  const siteTitle = `${profile.shortName || "Om Jadhav"} | Full Stack Developer`;
  const siteDescription =
    profile.intro ||
    `Portfolio of ${profile.name} (${profile.title}) in ${profile.location}.`;

  return {
    metadataBase: new URL(profile.siteUrl),
    title: siteTitle,
    description: siteDescription,
    openGraph: {
      type: "website",
      url: profile.siteUrl,
      title: siteTitle,
      description: siteDescription,
      siteName: profile.shortName || "Om Jadhav",
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: siteDescription,
    },
  };
}

export default async function Home() {
  const content = await getPortfolioContent();

  return (
    <PortfolioUIProvider>
      <div className="flex min-h-[100svh] flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[12px] focus:bg-btn-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-btn-primary-fg"
        >
          Skip to content
        </a>

        <LiquidNav profile={content.profile} />
        <CommandPalette
          profile={content.profile}
          projects={content.projects}
        />

        <main id="main-content" className="flex-1">
          <Hero
            profile={content.profile}
            skills={content.skills}
            projects={content.projects}
            stats={content.stats}
          />
          <About profile={content.profile} />
          <Skills skills={content.skills} projects={content.projects} />
          <Projects projects={content.projects} />
          <Experience experience={content.experience} />
          <Certifications
            achievements={content.achievements}
            certificates={content.certificates}
          />
          <Education education={content.profile.education} />
          <Contact profile={content.profile} />
        </main>

        <Footer profile={content.profile} />
      </div>
    </PortfolioUIProvider>
  );
}
