import heroSunriseFull from "@/assets/hero-sunrise.webp.asset.json";
import heroSunrise640 from "@/assets/hero-sunrise-640.webp.asset.json";
import heroSunrise960 from "@/assets/hero-sunrise-960.webp.asset.json";
import resumeDeskFull from "@/assets/resume-desk.webp.asset.json";
import resumeDesk640 from "@/assets/resume-desk-640.webp.asset.json";
import resumeDesk960 from "@/assets/resume-desk-960.webp.asset.json";
import firstStepFull from "@/assets/first-step.webp.asset.json";
import firstStep640 from "@/assets/first-step-640.webp.asset.json";
import firstStep960 from "@/assets/first-step-960.webp.asset.json";
import dawnHorizonFull from "@/assets/dawn-horizon.webp.asset.json";
import dawnHorizon640 from "@/assets/dawn-horizon-640.webp.asset.json";
import dawnHorizon960 from "@/assets/dawn-horizon-960.webp.asset.json";
import risingStepsFull from "@/assets/rising-steps.webp.asset.json";
import risingSteps640 from "@/assets/rising-steps-640.webp.asset.json";
import emptyStateDocumentsFull from "@/assets/empty-state-documents.webp.asset.json";
import emptyStateDocuments640 from "@/assets/empty-state-documents-640.webp.asset.json";
import emptyStateDocuments960 from "@/assets/empty-state-documents-960.webp.asset.json";
import careerGrowthBannerFull from "@/assets/career-growth-banner.webp.asset.json";
import careerGrowthBanner640 from "@/assets/career-growth-banner-640.webp.asset.json";
import careerGrowthBanner960 from "@/assets/career-growth-banner-960.webp.asset.json";

/** Responsive image sources: the browser picks the smallest file that fits the screen. */
type Pointer = { url: string };
function sources(full: Pointer, width: number, height: number, smaller: readonly (readonly [Pointer, number])[]) {
  return { src: full.url, width, height, srcSet: [...smaller.map(([p, w]) => `${p.url} ${w}w`), `${full.url} ${width}w`].join(", ") };
}

export const heroSunriseImage = sources(heroSunriseFull, 1600, 900, [[heroSunrise640, 640], [heroSunrise960, 960]]);
export const resumeDeskImage = sources(resumeDeskFull, 1200, 800, [[resumeDesk640, 640], [resumeDesk960, 960]]);
export const firstStepImage = sources(firstStepFull, 1200, 800, [[firstStep640, 640], [firstStep960, 960]]);
export const dawnHorizonImage = sources(dawnHorizonFull, 1600, 686, [[dawnHorizon640, 640], [dawnHorizon960, 960]]);
export const risingStepsImage = sources(risingStepsFull, 900, 1200, [[risingSteps640, 640]]);
export const emptyStateDocumentsImage = sources(emptyStateDocumentsFull, 1024, 768, [[emptyStateDocuments640, 640], [emptyStateDocuments960, 960]]);
export const careerGrowthBannerImage = sources(careerGrowthBannerFull, 1600, 640, [[careerGrowthBanner640, 640], [careerGrowthBanner960, 960]]);
