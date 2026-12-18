import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ListSkeleton } from "@/components/Skeletons";
import { keepPreviousData, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useRef, useState } from "react";
import { MessageCircle, Trash2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError, invalidProps, useFormErrors } from "@/components/FieldError";
import { discussionSchema, replySchema } from "@/lib/community-schema";
import { createDiscussion, createReply, deleteCommunityEntry } from "@/lib/community.functions";
import { discussionsKey, discussionsQuery } from "@/lib/community-queries";
import { PAGE_SIZE } from "@/lib/paging";
import { pageMeta } from "@/lib/page-meta";
import { errorsById } from "@/lib/form-errors";
import { reportError } from "@/lib/feedback";
import { confirmDelete } from "@/lib/confirm";
import { deleteWithUndo, useHiddenIds } from "@/lib/undo-delete";

export const Route = createFileRoute("/_authenticated/discussions")({
  staticData: { sitemap: false },
  head: () => pageMeta("Member discussions", "SoulSkill member career conversations and practical encouragement."),
  loader: async ({ context }) => { const { loadWorkspace } = await import("@/lib/workspace-loader"); await loadWorkspace(context.queryClient, context.user.id, ["discussions"]); },
  pendingComponent: ListSkeleton,
  errorComponent: DiscussionError,
  notFoundComponent: () => <p className="p-8">Discussion not found.</p>,
  component: DiscussionsPage,
});
function DiscussionError() {
  const router = useRouter();
  return <div className="p-8"><p role="alert">Discussions couldn’t load right now.</p><Button onClick={() => void router.invalidate()}>Try again</Button></div>;
}
function DiscussionsPage() {
  // The first 20 load with the page; "Show more" asks for the next 20 and keeps the list in place meanwhile.
  const [count, setCount] = useState(PAGE_SIZE);
  const first = useSuspenseQuery(discussionsQuery());
  const more = useQuery({ ...discussionsQuery(count), enabled: count > PAGE_SIZE, placeholderData: keepPreviousData });
  const data = count > PAGE_SIZE && more.data ? more.data : first.data;
  const qc = useQueryClient();
  const publish = useServerFn(createDiscussion);
  const reply = useServerFn(createReply);
  const remove = useServerFn(deleteCommunityEntry);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [busy, setBusy] = useState<"discussion" | "reply" | null>(null);
  const [notice, setNotice] = useState("");
  const root = useRef<HTMLElement>(null);
  const hiddenIds = useHiddenIds();
  const posts = data.posts.filter(post => !hiddenIds.has(post.id));
  const replies = data.replies.filter(entry => !hiddenIds.has(entry.id));
  const discussionErrors = useMemo(() => {
    const parsed = discussionSchema.safeParse({ display_name: name, title, body });
    return parsed.success ? {} : errorsById(parsed.error.issues, path => `discussion-${String(path[0])}`);
  }, [name, title, body]);
  const replyErrors = useMemo(() => {
    const parsed = replySchema.safeParse({ display_name: name, body: replyBody, parent_id: replyTo });
    return parsed.success ? {} : errorsById(parsed.error.issues, path => path[0] === "body" ? "reply-body" : path[0] === "display_name" ? "discussion-display_name" : null);
  }, [name, replyBody, replyTo]);
  const discussionForm = useFormErrors(discussionErrors);
  const replyForm = useFormErrors(replyErrors);
  const nameErrors = { ...discussionForm.visible, ...replyForm.visible };

  async function run(kind: "discussion" | "reply", action: () => Promise<unknown>, done: () => void, success: string) {
    if (busy) return;
    setBusy(kind); setNotice("");
    try {
      await action(); done(); await qc.invalidateQueries({ queryKey: discussionsKey }); setNotice(success);
    } catch (error) {
      reportError(error, kind === "discussion" ? "Your discussion could not be published. Please try again." : "Your reply could not be published. Please try again.", () => void run(kind, action, done, success));
    } finally { setBusy(null); }
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = discussionSchema.safeParse({ display_name: name, title, body });
    if (!parsed.success) { discussionForm.check(root.current); return; }
    void run("discussion", () => publish({ data: parsed.data }), () => { setTitle(""); setBody(""); discussionForm.reset(); }, "Your discussion is published.");
  }
  function submitReply(e: React.FormEvent) {
    e.preventDefault();
    const parsed = replySchema.safeParse({ display_name: name, body: replyBody, parent_id: replyTo });
    if (!parsed.success) { replyForm.check(root.current); return; }
    void run("reply", () => reply({ data: parsed.data }), () => { setReplyBody(""); setReplyTo(null); replyForm.reset(); }, "Your reply is published.");
  }
  async function deleteEntry(id: string, postTitle?: string) {
    const approved = postTitle
      ? await confirmDelete(postTitle, "This discussion and all its replies will be deleted. You can undo this for 5 seconds after deleting.")
      : await confirmDelete("Reply");
    if (!approved) return;
    deleteWithUndo({
      id,
      label: postTitle ? "Discussion" : "Reply",
      run: () => remove({ data: { id } }),
      after: () => qc.invalidateQueries({ queryKey: discussionsKey }),
    });
  }
  return <main ref={root} className="mx-auto w-full max-w-4xl space-y-8 p-5 md:p-10">
    <header><p className="text-sm text-primary">SoulSkill Community</p><h1 className="mt-2 font-display text-4xl">Member discussions</h1><p className="mt-3 text-muted-foreground">Share a question, a lesson or a little encouragement.</p><Link to="/community" className="text-sm text-primary underline">Community guidelines</Link></header>
    <form onSubmit={submit} onBlur={discussionForm.onBlur} noValidate className="space-y-4 border-y border-border py-6"><h2 className="font-display text-2xl">Start a conversation</h2>
      <div className="space-y-2"><label htmlFor="discussion-display_name">Display name</label><Input id="discussion-display_name" required minLength={2} maxLength={60} value={name} onChange={e => setName(e.target.value)} autoComplete="nickname" {...invalidProps("discussion-display_name", nameErrors)} /><FieldError id="discussion-display_name" errors={nameErrors} /></div>
      <div className="space-y-2"><label htmlFor="discussion-title">Discussion title</label><Input id="discussion-title" required minLength={5} maxLength={160} value={title} onChange={e => setTitle(e.target.value)} {...invalidProps("discussion-title", discussionForm.visible)} /><FieldError id="discussion-title" errors={discussionForm.visible} /></div>
      <div className="space-y-2"><label htmlFor="discussion-body">Message</label><Textarea id="discussion-body" required minLength={5} maxLength={3000} rows={4} value={body} onChange={e => setBody(e.target.value)} {...invalidProps("discussion-body", discussionForm.visible)} /><FieldError id="discussion-body" errors={discussionForm.visible} /></div>
      <p className="text-sm text-muted-foreground">Visible to signed-in members. Keep sensitive personal information private.</p>
      <Button variant="ink" loading={busy === "discussion"} loadingText="Publishing…"><Send />Publish discussion</Button>
    </form>
    {notice && <p role="status" aria-live="polite" className="text-foreground">{notice}</p>}
    <section className="space-y-6"><h2 className="font-display text-2xl">Latest conversations</h2>{!posts.length && <div className="py-8 text-center text-muted-foreground"><MessageCircle className="mx-auto mb-3 size-8 text-primary" /><p>No discussions yet. Yours could be the first.</p><Button variant="outline" className="mt-4" onClick={() => document.getElementById("discussion-title")?.focus()}>Write the first discussion</Button></div>}
      {posts.map(post => <article key={post.id} className="rounded-lg border border-border bg-card p-5 shadow-soft">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="break-words font-display text-2xl text-card-foreground">{post.title}</h3><p className="mt-1 break-words text-xs text-muted-foreground">{post.display_name} · {post.created_at.slice(0, 10)}</p></div>{(data.admin || post.user_id === data.userId) && <Button variant="ghost" size="icon" title="Delete discussion" aria-label={`Delete discussion ${post.title}`} disabled={!!busy} onClick={() => void deleteEntry(post.id, post.title)}><Trash2 /></Button>}</div>
        <p className="mt-4 whitespace-pre-wrap break-words text-card-foreground">{post.body}</p>
        <div className="mt-5 space-y-4 border-t border-border pt-4">{replies.filter(r => r.parent_id === post.id).map(r => <div key={r.id} className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words text-xs text-muted-foreground">{r.display_name} · {r.created_at.slice(0, 10)}</p><p className="mt-1 whitespace-pre-wrap break-words">{r.body}</p></div>{(data.admin || r.user_id === data.userId) && <Button variant="ghost" size="icon" aria-label={`Delete reply ${r.body.slice(0, 40)}`} title="Delete reply" disabled={!!busy} onClick={() => void deleteEntry(r.id)}><Trash2 /></Button>}</div>)}</div>
        <Button variant="ghost" className="mt-3" onClick={() => { setReplyTo(replyTo === post.id ? null : post.id); setReplyBody(""); replyForm.reset(); }}><MessageCircle />Reply</Button>
        {replyTo === post.id && <form onSubmit={submitReply} onBlur={replyForm.onBlur} noValidate className="mt-3 space-y-3"><div className="space-y-2"><label htmlFor="reply-body">Reply message</label><Textarea id="reply-body" required minLength={5} maxLength={3000} value={replyBody} onChange={e => setReplyBody(e.target.value)} {...invalidProps("reply-body", replyForm.visible)} /><FieldError id="reply-body" errors={replyForm.visible} /></div><p className="text-xs text-muted-foreground">Posting as {name || "the display name entered above"}.</p><Button loading={busy === "reply"} loadingText="Posting…" variant="ink"><Send />Post reply</Button></form>}
      </article>)}
      {data.hasMore && <Button variant="outline" loading={more.isFetching && more.isPlaceholderData} loadingText="Loading…" onClick={() => setCount(c => c + PAGE_SIZE)}>Show more</Button>}
    </section>
  </main>;
}
