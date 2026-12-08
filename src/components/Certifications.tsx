"use client";

import { useState } from "react";
import Image from "next/image";
import { Award, ExternalLink, Eye, FileText, Trophy } from "lucide-react";
import type { AchievementContent, CertificateContent } from "@/lib/content";
import { Section } from "./Section";
import { Badge } from "./Badge";
import { CertViewer } from "./CertViewer";

const INITIAL_VISIBLE = 6;

interface CertificationsProps {
  achievements: AchievementContent[];
  certificates: CertificateContent[];
}

export function Certifications({
  achievements,
  certificates,
}: CertificationsProps) {
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [triggerEl, setTriggerEl] = useState<HTMLButtonElement | null>(null);

  const visibleItems = showAll
    ? certificates
    : certificates.slice(0, INITIAL_VISIBLE);

  const viewableCertificates = certificates.filter((c) => Boolean(c.fileUrl));

  return (
    <Section
      id="certifications"
      eyebrow="05 / ACHIEVEMENTS & CERTIFICATIONS"
      title="Achievements & Certifications"
      subtitle="Competitive recognitions, scholarships, campus leadership, and verified training."
    >
      <div className="space-y-10">
        {achievements.length > 0 ? (
          <div>
            <h3 className="mb-4 font-mono text-xs font-medium uppercase tracking-[0.12em] text-subtle">
              Achievements
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {achievements.map((item) => (
                <article
                  key={item.id}
                  className="card-surface card-surface-hover flex items-start gap-3.5 p-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-2 text-accent-ink">
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="break-words text-base font-semibold leading-snug text-text">
                        {item.title}
                      </h4>
                      {item.detail ? (
                        <Badge variant="accent">{item.detail}</Badge>
                      ) : null}
                    </div>
                    {item.organization ? (
                      <p className="mt-1 break-words font-mono text-xs text-muted">
                        {item.organization}
                      </p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        <div>
          <h3 className="mb-4 font-mono text-xs font-medium uppercase tracking-[0.12em] text-subtle">
            Certifications
          </h3>

          {certificates.length === 0 ? (
            <div className="card-surface p-6 text-base text-muted">
              No certifications added yet.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                {visibleItems.map((cert) => {
                  const viewableIndex = viewableCertificates.findIndex(
                    (c) => c.id === cert.id
                  );
                  const hasActions = Boolean(cert.fileUrl || cert.verifyUrl);

                  return (
                    <article
                      key={cert.id}
                      className="card-surface card-surface-hover flex min-w-0 flex-col justify-between p-4 sm:p-5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-border bg-surface-2 text-accent-ink sm:h-11 sm:w-11">
                            {cert.fileType === "image" && cert.fileUrl ? (
                              <Image
                                src={cert.fileUrl}
                                alt={cert.title}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            ) : cert.fileUrl ? (
                              <FileText
                                className="h-5 w-5"
                                aria-hidden="true"
                              />
                            ) : (
                              <Award className="h-5 w-5" aria-hidden="true" />
                            )}
                          </div>
                          {cert.date ? (
                            <Badge variant="pill">{cert.date}</Badge>
                          ) : null}
                        </div>

                        <h4 className="mt-3.5 break-words text-sm font-semibold leading-snug text-text sm:mt-4 sm:text-base">
                          {cert.title}
                        </h4>
                        {cert.issuer ? (
                          <p className="mt-1 break-words font-mono text-xs text-muted">
                            {cert.issuer}
                          </p>
                        ) : null}
                      </div>

                      {hasActions ? (
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3.5">
                          {cert.fileUrl && viewableIndex !== -1 ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                setTriggerEl(e.currentTarget);
                                setActiveIndex(viewableIndex);
                              }}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-border-hover bg-surface-2 px-3 text-xs font-medium text-text transition duration-150 hover:border-accent/40 hover:text-accent-ink active:scale-[0.98]"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View</span>
                            </button>
                          ) : null}

                          {cert.verifyUrl ? (
                            <a
                              href={cert.verifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] px-3 text-xs font-medium text-muted transition-colors duration-150 hover:text-accent-ink active:scale-[0.98]"
                            >
                              <span>Verify</span>
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          ) : null}
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>

              {certificates.length > INITIAL_VISIBLE ? (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className="inline-flex min-h-[44px] items-center rounded-[12px] border border-border-hover bg-white px-5 text-sm font-medium text-text shadow-xs transition duration-150 hover:border-accent/40 hover:text-accent-ink active:scale-[0.98]"
                  >
                    {showAll
                      ? "Show fewer"
                      : `Show all (${certificates.length})`}
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      <CertViewer
        certificates={viewableCertificates}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        onClose={() => {
          setActiveIndex(null);
          triggerEl?.focus();
        }}
      />
    </Section>
  );
}
