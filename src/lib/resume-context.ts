export const industries = ["Healthcare", "Finance & accounting", "Education", "Engineering & manufacturing", "Construction & skilled trades", "Hospitality & tourism", "Sales & retail", "Marketing & communications", "Legal", "Public service", "Technology", "Science & research", "Arts & media", "Logistics & operations"];
type Guidance = { label: string; advice: string; industryAdvice: string; sources: { name: string; url: string }[] };
// Only guidance read from a named source is presented as country guidance; every other country gets the general fallback.
export function applicationGuidance(country: string, industry: string): Guidance {
  const c = country.trim();
  const industryAdvice = industry ? `For ${industry}, prioritise relevant experience, qualifications and skills you actually hold. Check the job advert for any required licences, portfolio, registration or specialist CV format; never add credentials you do not have.` : "Choose any industry or enter your own. All templates can be used across professions; specialist applications may require additional sections or forms.";
  if (/^(india|bharat)$/i.test(c)) return {
    label: "India career guidance",
    advice: "Naukri's career guide recommends a reverse-chronological resume for most job seekers in India, one page if you have under five years of paid experience, and tailoring each point to the job advert. The Government of India's National Career Service CV builder also asks for languages with proficiency levels, so list the languages you speak under Skills when they matter for the role. This is published career advice, not an official standard; follow the employer's own instructions first.",
    industryAdvice,
    sources: [{ name: "Naukri: how to write a resume", url: "https://www.naukri.com/career-advice/how-to-write-a-resume" }, { name: "National Career Service CV builder", url: "https://ncs.gov.in/cvbuilder" }],
  };
  if (/^(uk|united kingdom|great britain)$/i.test(c)) return {
    label: "UK career-service guidance",
    advice: "Use clear headings and a consistent readable font. Tailor your CV to the job advert and check spelling, grammar and contact details.",
    industryAdvice,
    sources: [{ name: "National Careers Service guidance", url: "https://nationalcareers.service.gov.uk/careers-advice/cv-sections" }],
  };
  return {
    label: "General international guidance",
    advice: "Use clear sections, relevant evidence and the language requested in the job advert. Check the employer’s required format, length and local application instructions; country-specific standards are not verified here.",
    industryAdvice,
    sources: [],
  };
}
