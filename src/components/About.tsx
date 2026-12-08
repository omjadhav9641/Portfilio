import { Award, Compass, GraduationCap, MapPin, Terminal } from "lucide-react";
import type { ProfileContent } from "@/lib/content";
import { Section } from "./Section";
import { Badge } from "./Badge";

export function About({ profile }: { profile: ProfileContent }) {
  const primaryEdu = profile.education[0];

  return (
    <Section
      id="about"
      eyebrow="01 / ABOUT"
      title="About Me"
      subtitle="Engineering undergraduate focused on reliable software, backend APIs, and applied AI."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
        {/* Intro & career goal tile */}
        <article className="card-surface card-surface-hover min-w-0 p-5 sm:p-6 md:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-subtle">
              <Terminal className="h-4 w-4 text-accent-ink" aria-hidden="true" />
              <span>Overview &amp; Goal</span>
            </div>
            {profile.location ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                <MapPin className="h-3.5 w-3.5 text-accent-ink" aria-hidden="true" />
                <span>{profile.location}</span>
              </span>
            ) : null}
          </div>
          {profile.aboutSummary ? (
            <p className="mt-4 max-w-[65ch] break-words text-base leading-[1.7] text-text">
              {profile.aboutSummary}
            </p>
          ) : null}
          {profile.careerGoal ? (
            <p className="mt-3 max-w-[65ch] break-words text-base leading-[1.7] text-muted">
              {profile.careerGoal}
            </p>
          ) : null}
        </article>

        {/* Campus role tile */}
        {profile.campusRoleTitle ? (
          <article className="card-surface card-surface-hover flex min-w-0 flex-col justify-between p-5 sm:p-6 md:col-span-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Award className="h-4 w-4 text-accent-ink" aria-hidden="true" />
                {profile.campusRolePeriod ? (
                  <Badge variant="accent">{profile.campusRolePeriod}</Badge>
                ) : null}
              </div>
              <h3 className="mt-4 break-words text-lg font-semibold tracking-[-0.02em] text-text">
                {profile.campusRoleTitle}
              </h3>
              {profile.campusRoleOrg ? (
                <p className="mt-1 break-words font-mono text-xs text-subtle">
                  {profile.campusRoleOrg}
                </p>
              ) : null}
            </div>
            {profile.campusRoleSummary ? (
              <p className="mt-4 break-words text-sm leading-[1.6] text-muted">
                {profile.campusRoleSummary}
              </p>
            ) : null}
          </article>
        ) : null}

        {/* Education snapshot tile */}
        {primaryEdu ? (
          <article className="card-surface card-surface-hover min-w-0 p-5 sm:p-6 md:col-span-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-subtle">
              <GraduationCap className="h-4 w-4 text-accent-ink" aria-hidden="true" />
              <span>Current Degree</span>
            </div>
            <h3 className="mt-3 break-words text-base font-semibold text-text sm:text-lg">
              {primaryEdu.degree}
            </h3>
            <p className="mt-1 break-words text-sm text-muted">
              {primaryEdu.institution}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {primaryEdu.period ? (
                <Badge variant="pill">{primaryEdu.period}</Badge>
              ) : null}
              {primaryEdu.score ? (
                <Badge variant="accent">{primaryEdu.score}</Badge>
              ) : null}
            </div>
          </article>
        ) : null}

        {/* Interests tile */}
        {profile.interests.length > 0 ? (
          <article className="card-surface card-surface-hover min-w-0 p-5 sm:p-6 md:col-span-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-subtle">
              <Compass className="h-4 w-4 text-accent-ink" aria-hidden="true" />
              <span>Engineering Focus</span>
            </div>
            <p className="mt-3 text-sm leading-[1.6] text-muted">
              Core areas I actively build and explore across internships and coursework:
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.interests.map((interest) => (
                <Badge key={interest} interactive>
                  {interest}
                </Badge>
              ))}
            </div>
          </article>
        ) : null}
      </div>
    </Section>
  );
}
