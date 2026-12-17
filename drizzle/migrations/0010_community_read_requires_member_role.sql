DROP POLICY IF EXISTS "Members read discussions" ON public.community_entries;

CREATE POLICY "Members read discussions" ON public.community_entries
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles r
      WHERE r.user_id = (SELECT auth.uid())
    )
  );