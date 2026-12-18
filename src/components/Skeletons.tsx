import type { ReactNode } from "react";
import { Skeleton } from "./ui/skeleton";

function Busy({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return <div role="status" aria-busy="true" aria-live="polite" data-testid="skeleton" className={className}><span className="sr-only">{label}</span>{children}</div>;
}
function Head() {
  return <div className="space-y-3"><Skeleton className="h-3 w-24" /><Skeleton className="h-10 w-64 max-w-full" /></div>;
}
const rows = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Dashboard: greeting, action tiles, figures and a short list. */
export function DashboardSkeleton() {
  return <Busy label="Loading your dashboard…" className="mx-auto max-w-6xl space-y-8"><Head />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{rows(4).map(i => <Skeleton key={i} className="h-32 rounded-lg" />)}</div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{rows(4).map(i => <Skeleton key={i} className="h-28 rounded-lg" />)}</div>
    <div className="space-y-3">{rows(3).map(i => <Skeleton key={i} className="h-14" />)}</div>
  </Busy>;
}
/** Resume Studio: resume cards, editor panel and page preview. */
export function ResumeStudioSkeleton() {
  return <Busy label="Loading Resume Studio…" className="mx-auto max-w-7xl space-y-8"><Head />
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)] 2xl:grid-cols-[180px_minmax(0,1fr)_minmax(340px,0.85fr)]">
      <div className="space-y-2 lg:col-span-2 2xl:col-span-1">{rows(3).map(i => <Skeleton key={i} className="h-16" />)}</div>
      <EditorPanel />
      <Skeleton className="aspect-[210/297] w-full rounded-lg" />
    </div>
  </Busy>;
}
function EditorPanel() {
  return <div className="space-y-6"><div className="grid gap-4 sm:grid-cols-2">{rows(6).map(i => <div key={i} className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-11 md:h-9" /></div>)}</div><Skeleton className="h-28" /><Skeleton className="h-40 rounded-md" /></div>;
}
/** Profile: the editor panel beside the completeness figure. */
export function EditorSkeleton() {
  return <Busy label="Loading your profile…" className="mx-auto max-w-5xl space-y-8"><Head /><div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_220px]"><EditorPanel /><Skeleton className="h-32" /></div></Busy>;
}
/** A form card above a list of rows: applications, journal, job search, coach. */
export function ListSkeleton({ label = "Loading your career workspace…" }: { label?: string }) {
  return <Busy label={label} className="mx-auto max-w-6xl space-y-8"><Head /><Skeleton className="h-44 rounded-lg" /><ListRows /></Busy>;
}
export function ListRows({ count = 4 }: { count?: number }) {
  return <div className="space-y-3">{rows(count).map(i => <div key={i} className="space-y-2 rounded-lg border border-border p-4"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>)}</div>;
}
/** A grid of cards: journey, vision board, growth report. */
export function CardGridSkeleton() {
  return <Busy label="Loading your career workspace…" className="mx-auto max-w-6xl space-y-8"><Head /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows(6).map(i => <Skeleton key={i} className="h-44 rounded-lg" />)}</div></Busy>;
}
/** Stacked panels: plans, settings. */
export function PanelsSkeleton({ label = "Loading…" }: { label?: string }) {
  return <Busy label={label} className="mx-auto max-w-6xl space-y-8"><Head />{rows(3).map(i => <Skeleton key={i} className="h-40 rounded-lg" />)}</Busy>;
}
/** A few lines for a small area inside a page. */
export function LinesSkeleton({ label, count = 3 }: { label: string; count?: number }) {
  return <Busy label={label} className="space-y-2">{rows(count).map(i => <Skeleton key={i} className={`h-4 ${i === count - 1 ? "w-2/3" : "w-full"}`} />)}</Busy>;
}
/** First paint before the workspace is known. */
export function PageSkeleton() {
  return <div className="min-h-screen bg-background p-5 md:p-10"><ListSkeleton label="Loading…" /></div>;
}
