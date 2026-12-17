import sans from "@/assets/resume-font-static.asset.json";
import serif from "@/assets/resume-serif.asset.json";
import mono from "@/assets/resume-mono.asset.json";
import type { CareerData, ResumeTemplate } from "./career-schema";
import { defaultPresentation, type Presentation } from "./resume-design";
import { resumeContact, resumeSections } from "./resume-document";

export type ResumeTone = "accent" | "ink" | "paper" | "tint";
export type LayoutLine = { text: string; x: number; y: number; size: number; accent: boolean; center: boolean; tone?: ResumeTone };
export type LayoutShape = { kind: "rect" | "line"; x: number; y: number; w: number; h: number; tone?: ResumeTone };
export type LayoutPage = { lines: LayoutLine[]; shapes: LayoutShape[] };

type TemplateConfig = {
  margin: number;
  nameSize: number;
  nameAccent: boolean;
  centerHeader: boolean;
  heading: (title: string) => string;
  headingSize: number;
  headingRule: boolean;
  bodySize: number;
  headerGap: number;
  twoColumn: boolean;
  sidebarLeft?: boolean;
  headerStyle?: "band" | "tint" | "rule";
  pageShapes: (width: number, height: number, margin: number) => LayoutShape[];
};

const upper = (t: string) => t.toUpperCase();
const noShapes = () => [] as LayoutShape[];
const topRule = (w: number, _h: number, m: number): LayoutShape[] => [{ kind: "line", x: m, y: 24, w: w - 2 * m, h: 0 }];

const configs: Record<ResumeTemplate, TemplateConfig> = {
  classic: { margin: 48, nameSize: 30, nameAccent: false, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: false, pageShapes: topRule },
  modern: { margin: 48, nameSize: 34, nameAccent: true, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: false, pageShapes: w => [{ kind: "rect", x: 0, y: 0, w, h: 6 }] },
  executive: { margin: 54, nameSize: 32, nameAccent: true, centerHeader: true, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 16, twoColumn: false, pageShapes: topRule },
  technical: { margin: 48, nameSize: 28, nameAccent: true, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: false, pageShapes: (_w, h) => [{ kind: "rect", x: 26, y: 30, w: 2, h: h - 60 }] },
  innovator: { margin: 48, nameSize: 38, nameAccent: true, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 16, twoColumn: false, headerStyle: "rule", pageShapes: noShapes },
  corporate: { margin: 50, nameSize: 29, nameAccent: false, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: false, headerStyle: "rule", pageShapes: noShapes },
  creative: { margin: 44, nameSize: 32, nameAccent: true, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: true, sidebarLeft: true, headerStyle: "band", pageShapes: noShapes },
  graduate: { margin: 48, nameSize: 29, nameAccent: true, centerHeader: true, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: false, headerStyle: "tint", pageShapes: noShapes },
  minimal: { margin: 60, nameSize: 28, nameAccent: false, centerHeader: false, heading: upper, headingSize: 11, headingRule: false, bodySize: 10.5, headerGap: 18, twoColumn: false, pageShapes: noShapes },
  contemporary: { margin: 44, nameSize: 27, nameAccent: true, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: true, headerStyle: "tint", pageShapes: noShapes },
  projects: { margin: 44, nameSize: 36, nameAccent: true, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: false, headerStyle: "band", pageShapes: noShapes },
  columns: { margin: 44, nameSize: 27, nameAccent: true, centerHeader: false, heading: upper, headingSize: 11, headingRule: true, bodySize: 10.5, headerGap: 14, twoColumn: true, headerStyle: "rule", pageShapes: noShapes },
};

// One shared download per font, so a gallery of previews fetches and encodes it once.
const cachedFonts: Partial<Record<Presentation["font"], Promise<string>>> = {};
async function loadFont(font: Presentation["font"]) {
  const response = await fetch(({ sans, serif, mono })[font].url); if (!response.ok) throw new Error("Resume font unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer()); let raw = "";
  for (let i = 0; i < bytes.length; i += 0x8000) raw += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(raw);
}

export async function buildResume(content: CareerData, template: ResumeTemplate, presentation = defaultPresentation()) {
  const { jsPDF } = await import("jspdf");
  const pageSize = presentation.pageSize ?? "a4";
  const pdf = new jsPDF({ unit: "pt", format: pageSize });
  const font = presentation.font;
  let pending = cachedFonts[font];
  if (!pending) { pending = loadFont(font); cachedFonts[font] = pending; pending.catch(() => { delete cachedFonts[font]; }); }
  const binary = await pending;
  pdf.addFileToVFS("ResumeFont.ttf", binary); pdf.addFont("ResumeFont.ttf", "ResumeFont", "normal"); pdf.setFont("ResumeFont");

  const cfg = configs[template] ?? configs.classic;
  const width = pageSize === "letter" ? 612 : 595.28;
  const height = pageSize === "letter" ? 792 : 841.89;
  const margin = cfg.margin;
  const bottom = height - margin;
  const pageShapes = cfg.pageShapes(width, height, margin);
  const pages: LayoutPage[] = [{ lines: [], shapes: [...pageShapes] }];
  let page = 0, y = margin;
  const newPage = () => { page++; if (!pages[page]) pages.push({ lines: [], shapes: [...pageShapes] }); y = margin; };
  const lineHeight = (size: number) => size * 1.45;
  const wrap = (text: string, size: number, available: number) => { pdf.setFontSize(size); return pdf.splitTextToSize(text, available) as string[]; };
  const measure = (text: string, size: number, available: number) => wrap(text, size, available).length * lineHeight(size) + 5;
  const entryHeight = (e: { heading: string; meta: string; body: string }, available: number) =>
    (e.heading ? measure(e.heading, 11, available) : 0) + (e.meta ? measure(e.meta, 9.5, available) : 0) + (e.body ? measure(e.body, cfg.bodySize, available) : 0) + 5;
  const write = (text: string, size: number, accent = false, x = margin, available = width - 2 * margin, centered = false, tone?: ResumeTone) => {
    for (const line of wrap(text, size, available)) {
      if (y + size * 0.35 > bottom) newPage();
      pages[page]?.lines.push({ text: line, x: centered ? width / 2 : x, y, size, accent, center: centered, ...(tone ? { tone } : {}) });
      y += lineHeight(size);
    }
    y += 5;
  };

  const headerTone = cfg.headerStyle === "band" ? "paper" : undefined;
  write(content.full_name || "Your name", cfg.nameSize, cfg.nameAccent, margin, width - 2 * margin, cfg.centerHeader, headerTone);
  if (content.headline || content.current_role) write(content.headline || content.current_role, cfg.headerStyle === "band" ? 14 : 12, false, margin, width - 2 * margin, cfg.centerHeader, headerTone);
  if (resumeContact(content)) write(resumeContact(content), 9.5, false, margin, width - 2 * margin, cfg.centerHeader, headerTone);
  y += cfg.headerGap;
  const headerEnd = y;
  if (cfg.headerStyle === "band" || cfg.headerStyle === "tint") pages[0]?.shapes.push({ kind: "rect", x: 0, y: 0, w: width, h: headerEnd - 10, tone: cfg.headerStyle === "band" ? "accent" : "tint" });
  if (cfg.headerStyle === "rule") pages[0]?.shapes.push({ kind: "rect", x: margin, y: headerEnd - 12, w: width - margin * 2, h: template === "corporate" ? 2 : 4 });

  const sections = resumeSections(content, presentation);
  const renderSections = (selected: typeof sections, x: number, available: number) => {
    for (const section of selected) {
      const headingText = cfg.heading(section.title);
      const headingH = measure(headingText, cfg.headingSize, available) + (cfg.headingRule ? 6 : 0);
      const first = section.entries[0];
      // Never leave a section heading isolated at the bottom of a page.
      if (y > margin && y + headingH + (first ? Math.min(entryHeight(first, available), 60) : 0) > bottom) newPage();
      const headingPage = page, headingY = y;
      write(headingText, cfg.headingSize, true, x, available);
      if (cfg.headingRule) pages[headingPage]?.shapes.push({ kind: "line", x, y: headingY + 5, w: available, h: 0 });
      for (const e of section.entries) {
        // Keep short entries together; long ones flow on so a page is never left half empty.
        if (y > margin && y + entryHeight(e, available) > bottom && entryHeight(e, available) < (bottom - margin) * 0.3) newPage();
        if (e.heading) write(e.heading, 11, false, x, available);
        if (e.meta) write(e.meta, 9.5, false, x, available);
        if (e.body) write(e.body, cfg.bodySize, false, x, available);
        y += 5;
      }
      y += 10;
    }
  };

  if (cfg.twoColumn) {
    const sidebarW = (width - 2 * margin) * 0.32;
    const mainW = width - 2 * margin - sidebarW - 28;
    const sidebarX = cfg.sidebarLeft ? margin : width - margin - sidebarW;
    const mainX = cfg.sidebarLeft ? margin + sidebarW + 28 : margin;
    renderSections(sections.filter(s => !["skills", "education", "certifications"].includes(s.key)), mainX, mainW);
    page = 0; y = headerEnd;
    renderSections(sections.filter(s => ["skills", "education", "certifications"].includes(s.key)), sidebarX, sidebarW);
    const sidebarLast = page;
    pages.forEach((p, i) => i <= sidebarLast && p.shapes.unshift({ kind: "rect", x: sidebarX - 12, y: i === 0 ? headerEnd - 4 : margin - 12, w: sidebarW + 24, h: bottom - (i === 0 ? headerEnd - 4 : margin - 12) + 12, tone: "tint" }));
  } else renderSections(sections, margin, width - margin * 2);

  if (pages.length > 1) pages.forEach((p, i) => p.lines.push({ text: `Page ${i + 1} of ${pages.length}`, x: width / 2, y: height - margin / 2 - 6, size: 7.5, accent: false, center: true }));
  return { pdf, pages, width, height, template, presentation };
}
