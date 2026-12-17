CREATE TABLE public.cover_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  resume_id uuid REFERENCES public.resumes(id) ON DELETE SET NULL,
  title text NOT NULL DEFAULT 'Cover letter' CHECK (char_length(title) <= 200),
  company text NOT NULL DEFAULT '' CHECK (char_length(company) <= 200),
  role text NOT NULL DEFAULT '' CHECK (char_length(role) <= 200),
  job_description text NOT NULL DEFAULT '' CHECK (char_length(job_description) <= 15000),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 8000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cover_letters_user_updated_idx ON public.cover_letters (user_id, updated_at DESC);
CREATE INDEX cover_letters_resume_id_idx ON public.cover_letters (resume_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cover_letters TO authenticated;
GRANT ALL ON public.cover_letters TO service_role;
ALTER TABLE public.cover_letters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads cover letters" ON public.cover_letters FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Owner with full access creates cover letters" ON public.cover_letters FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND (SELECT public.has_full_access((SELECT auth.uid())))
    AND (resume_id IS NULL OR EXISTS (SELECT 1 FROM public.resumes r WHERE r.id = cover_letters.resume_id AND r.user_id = (SELECT auth.uid()))));
CREATE POLICY "Owner edits cover letters" ON public.cover_letters FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid())
    AND (resume_id IS NULL OR EXISTS (SELECT 1 FROM public.resumes r WHERE r.id = cover_letters.resume_id AND r.user_id = (SELECT auth.uid()))));
CREATE POLICY "Owner deletes cover letters" ON public.cover_letters FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));