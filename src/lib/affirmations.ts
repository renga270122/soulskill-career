// Original SoulSkill affirmations: encouragement for the effort, never a promise of an outcome.
export const AFFIRMATIONS = [
  "My experience has value, and I can describe it clearly.",
  "Every application I send teaches me something useful.",
  "I prepare with care and show up as myself.",
  "I am learning what I need for the work I want.",
  "I take one meaningful step today.",
  "I speak about my work with honesty and confidence.",
  "A no is information, not a verdict on my worth.",
  "I am allowed to grow at my own pace.",
  "My story makes sense, and I am the right person to tell it.",
  "I choose progress over perfection today.",
  "I bring more to a team than a list of skills.",
  "The effort I put in today is something I can be proud of.",
] as const;
/** Same affirmation for everyone on a given UTC day, so server and browser agree. */
export function affirmationIndex(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000) % AFFIRMATIONS.length;
}
export function affirmationAt(index: number) {
  return AFFIRMATIONS[((index % AFFIRMATIONS.length) + AFFIRMATIONS.length) % AFFIRMATIONS.length] ?? AFFIRMATIONS[0];
}
