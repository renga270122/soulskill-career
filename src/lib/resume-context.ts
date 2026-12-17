export const industries = ["Healthcare", "Finance & accounting", "Education", "Engineering & manufacturing", "Construction & skilled trades", "Hospitality & tourism", "Sales & retail", "Marketing & communications", "Legal", "Public service", "Technology", "Science & research", "Arts & media", "Logistics & operations"];
export function applicationGuidance(country: string, industry: string) {
  const uk = /^(uk|united kingdom|great britain)$/i.test(country.trim());
  return {
    label: uk ? "UK career-service guidance" : "General international guidance",
    advice: uk ? "Use clear headings and a consistent readable font. Tailor your CV to the job advert and check spelling, grammar and contact details." : "Use clear sections, relevant evidence and the language requested in the job advert. Check the employer’s required format, length and local application instructions; country-specific standards are not verified here.",
    industryAdvice: industry ? `For ${industry}, prioritise relevant experience, qualifications and skills you actually hold. Check the job advert for any required licences, portfolio, registration or specialist CV format; never add credentials you do not have.` : "Choose any industry or enter your own. All templates can be used across professions; specialist applications may require additional sections or forms.",
    source: uk ? "https://nationalcareers.service.gov.uk/careers-advice/cv-sections" : null,
  };
}
