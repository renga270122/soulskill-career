/** The stored record of a member's choice about update and offer emails. Withdrawing clears the agreement date. */
export function consentRecord(userId: string, agreed: boolean, now = new Date()) {
  return { user_id: userId, agreed, agreed_at: agreed ? now.toISOString() : null, updated_at: now.toISOString() };
}
