DROP POLICY "Member reads own email consent" ON public.email_consents;
DROP POLICY "Admins read email consents" ON public.email_consents;
CREATE POLICY "Member or admin reads email consent" ON public.email_consents FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));