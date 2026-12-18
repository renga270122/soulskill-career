-- Indexes for per-user filters, sort orders and foreign keys
CREATE INDEX IF NOT EXISTS resumes_owner_updated ON public.resumes (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS resumes_original_id_idx ON public.resumes (original_id) WHERE original_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS job_applications_resume_id_idx ON public.job_applications (resume_id) WHERE resume_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS career_action_tasks_journey_id_idx ON public.career_action_tasks (journey_id);
CREATE INDEX IF NOT EXISTS career_journeys_owner_created ON public.career_journeys (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS community_entries_user_id_idx ON public.community_entries (user_id);
CREATE INDEX IF NOT EXISTS resume_originals_owner_created ON public.resume_originals (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS payment_orders_owner_created ON public.payment_orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS premium_entitlements_owner_expires ON public.premium_entitlements (user_id, expires_at DESC);
CREATE INDEX IF NOT EXISTS feedback_created_idx ON public.feedback (created_at DESC);
CREATE INDEX IF NOT EXISTS feedback_user_id_idx ON public.feedback (user_id) WHERE user_id IS NOT NULL;

-- Same conditions as before; the signed-in user and role are resolved once per query, not once per row.
ALTER POLICY "Own AI usage readable" ON public.ai_usage USING (user_id = (select auth.uid()));
ALTER POLICY "Owner candidate details" ON public.candidate_details USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
ALTER POLICY "Candidate owns tasks" ON public.career_action_tasks
  USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)))
  WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)));
ALTER POLICY "Candidate owns intentions" ON public.career_intentions
  USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)))
  WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)));
ALTER POLICY "Candidate owns journeys" ON public.career_journeys
  USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)))
  WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)));
ALTER POLICY "Candidate owns private career records" ON public.career_records
  USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)))
  WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)));
ALTER POLICY "Members post as themselves" ON public.community_entries WITH CHECK (user_id = (select auth.uid()));
ALTER POLICY "Owners and admins delete discussions" ON public.community_entries
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));
ALTER POLICY "Own eligibility readable" ON public.eligibility_declarations USING (user_id = (select auth.uid()));
ALTER POLICY "Admins read feedback" ON public.feedback USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
ALTER POLICY "Anyone can send feedback" ON public.feedback WITH CHECK (user_id IS NULL OR user_id = (select auth.uid()));
ALTER POLICY "Candidate owns applications" ON public.job_applications
  USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)))
  WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role))
    AND (resume_id IS NULL OR EXISTS (SELECT 1 FROM public.resumes r WHERE r.id = job_applications.resume_id AND r.user_id = (select auth.uid()))));
ALTER POLICY "Candidate owns job search items" ON public.job_search_items
  USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)))
  WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'candidate'::public.app_role)));
ALTER POLICY "Own payments readable" ON public.payment_orders USING (user_id = (select auth.uid()));
ALTER POLICY "Own entitlements readable" ON public.premium_entitlements USING (user_id = (select auth.uid()));
ALTER POLICY "Own profile delete" ON public.profiles USING (id = (select auth.uid()));
ALTER POLICY "Own profile read" ON public.profiles USING (id = (select auth.uid()));
ALTER POLICY "Own profile update" ON public.profiles USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));
ALTER POLICY "Recruiters read discoverable" ON public.profiles
  USING (discoverable = true AND ((select public.has_role((select auth.uid()), 'recruiter'::public.app_role)) OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))));
ALTER POLICY "Owner original resumes" ON public.resume_originals USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
ALTER POLICY "Owner resumes" ON public.resumes USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
ALTER POLICY "Own roles readable" ON public.user_roles USING (user_id = (select auth.uid()));