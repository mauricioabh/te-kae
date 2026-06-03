"use client";

import Image from "next/image";
import type { ChallengeListItem } from "@/lib/taikai/types";
import { SOURCE_LABELS } from "@/lib/hackathons/labels";
import { DATE_TBA_LABEL } from "@/lib/hackathons/dateLabel";
import { hackathonExternalUrl } from "@/lib/hackathons/types";
import { cn, formatPrize } from "@/lib/utils";

interface HackathonCardProps {
  hackathon: ChallengeListItem;
}

export function HackathonCard({ hackathon }: HackathonCardProps) {
  const coverUrl =
    hackathon.coverImageFile?.url ??
    hackathon.cardImageFile?.url ??
    "/placeholder-cover.svg";
  const orgLogo =
    hackathon.organization.coverImageFile?.url ??
    hackathon.logoImageFile?.url;
  const dateBadge =
    hackathon.dateLabel ?? hackathon.currentStep?.name ?? null;
  const isDaysLeft = dateBadge ? /day(s)? left/i.test(dateBadge) : false;
  const isTba = dateBadge === DATE_TBA_LABEL;

  return (
    <a
      href={hackathonExternalUrl(hackathon)}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-sm transition duration-300 ease-out hover:-translate-y-0.5 hover:border-accent-muted hover:shadow-[var(--shadow-md)]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-background-muted">
        <Image
          src={coverUrl}
          alt={hackathon.name}
          fill
          className="object-cover transition duration-500 ease-out group-hover:scale-105"
          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 16vw"
          unoptimized
        />
        {hackathon.source && (
          <span className="absolute left-2 top-2 rounded-md bg-accent/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-md backdrop-blur-sm">
            {SOURCE_LABELS[hackathon.source]}
          </span>
        )}
        {dateBadge && (
          <span
            className={cn(
              "absolute bottom-2 right-2 z-20 max-w-[calc(100%-3.5rem)] rounded px-2 py-1 text-right text-[10px] font-semibold uppercase leading-tight tracking-wide text-white shadow",
              isDaysLeft
                ? "bg-accent-hover/95"
                : isTba
                  ? "bg-slate-600/90"
                  : "bg-slate-900/80",
            )}
          >
            {dateBadge}
          </span>
        )}
        {orgLogo && (
          <div className="absolute -bottom-4 left-3 z-10 h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-white shadow">
            <Image
              src={orgLogo}
              alt={hackathon.organization.name}
              width={40}
              height={40}
              className="h-full w-full object-cover"
              unoptimized
            />
          </div>
        )}
        <div className="absolute right-2 top-2 z-10 flex max-w-[55%] flex-wrap justify-end gap-1 text-xs text-white">
          {hackathon.participantsCount > 0 && (
            <span className="rounded bg-black/50 px-1.5 py-0.5">
              {hackathon.participantsCount} participants
            </span>
          )}
          {hackathon.projectsCount > 0 && (
            <span className="rounded bg-black/50 px-1.5 py-0.5">
              {hackathon.projectsCount} projects
            </span>
          )}
        </div>
      </div>

      <div className={cn("flex flex-1 flex-col p-3", orgLogo ? "pt-5" : "pt-3")}>
        {dateBadge && (
          <p
            className={cn(
              "mb-1 text-[11px] font-semibold tracking-wide",
              isTba ? "normal-case text-foreground-muted" : "uppercase text-accent",
            )}
          >
            {dateBadge}
          </p>
        )}
        <h2 className="line-clamp-2 text-sm font-bold text-foreground transition-colors duration-200 group-hover:text-accent">
          {hackathon.name}
        </h2>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-foreground-muted">
          {hackathon.shortDescription}
        </p>
        {hackathon.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {hackathon.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.title}
                className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium text-foreground-muted transition-colors group-hover:border-accent-muted group-hover:text-accent"
              >
                {tag.title}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto border-t border-border/60 pt-2 text-xs text-foreground-muted">
          <span className="text-foreground-muted/70">Prize </span>
          <span className="font-bold text-foreground">
            {formatPrize(hackathon.prize, hackathon.prizeCurrency.name)}
          </span>
        </div>
      </div>
    </a>
  );
}
