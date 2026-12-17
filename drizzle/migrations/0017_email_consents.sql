CREATE TABLE public.email_consents (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  agreed boolean NOT NULL DEFAULT false,
  agreed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.email_consents TO authenticated;
GRANT ALL ON public.email_consents TO service_role;
ALTER TABLE public.email_consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Member reads own email consent" ON public.email_consents FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Admins read email consents" ON public.email_consents FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Member records own email consent" ON public.email_consents FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Member changes own email consent" ON public.email_consents FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'));
  INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'candidate'::public.app_role);
  -- Optional agreement to update emails, ticked by the person on the sign-up form. Never grants access.
  IF (new.raw_user_meta_data->>'marketing_opt_in') = 'true' THEN
    INSERT INTO public.email_consents (user_id, agreed, agreed_at) VALUES (new.id, true, now()) ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN new;
END; $function$;