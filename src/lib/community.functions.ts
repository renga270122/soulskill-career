import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { discussionSchema, replySchema, entryIdSchema } from "./community-schema";
import { PAGE_SIZE } from "./paging";

const cols = "id,user_id,parent_id,display_name,title,body,created_at";
/** Newest discussions, 20 at a time; `count` is how many the member has asked to see so far. */
export const listDiscussions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ count: z.number().int().min(PAGE_SIZE).max(1000).default(PAGE_SIZE) }).default({ count: PAGE_SIZE })).handler(async ({ context, data: input }) => {
  // One extra row tells whether more exist; the admin check runs alongside.
  const [{ data: found, error }, { data: admin }] = await Promise.all([
    context.supabase.from("community_entries").select(cols).is("parent_id", null).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(input.count + 1),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
  ]);
  if (error) throw new Error("Could not load discussions. Please try again.");
  const posts = found.slice(0, input.count);
  const ids = posts.map(p => p.id);
  const replies = ids.length ? await context.supabase.from("community_entries").select(cols).in("parent_id", ids).order("created_at", { ascending: true }) : { data: [], error: null };
  if (replies.error) throw new Error("Could not load replies. Please try again.");
  return { posts, replies: replies.data ?? [], userId: context.userId, admin: admin === true, hasMore: found.length > input.count };
});
export const createDiscussion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(discussionSchema).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from("community_entries").insert({ ...data, user_id: context.userId });
  if (error) throw new Error("Could not publish your discussion. Please try again.");
  return { ok: true };
});
export const createReply = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(replySchema).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from("community_entries").insert({ ...data, user_id: context.userId });
  if (error) throw new Error("Could not publish your reply. Please try again.");
  return { ok: true };
});
export const deleteCommunityEntry = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(entryIdSchema).handler(async ({ context, data }) => {
  const { data: removed, error } = await context.supabase.from("community_entries").delete().eq("id", data.id).select("id").maybeSingle();
  if (error || !removed) throw new Error("This message could not be deleted.");
  return { ok: true };
});