CREATE TABLE public.access_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  free_for_all boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.access_settings TO anon, authenticated;
GRANT ALL ON public.access_settings TO service_role;
ALTER TABLE public.access_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read the access setting" ON public.access_settings FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.access_settings (id, free_for_all) VALUES (true, true);

CREATE OR REPLACE FUNCTION public.has_full_access(_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
SELECT (auth.uid() IS NULL OR _user_id=auth.uid()) AND (
EXISTS(SELECT 1 FROM public.access_settings WHERE free_for_all)
OR EXISTS(SELECT 1 FROM public.eligibility_declarations WHERE user_id=_user_id AND declared AND status='approved' AND category IN ('fresh_graduate','first_time_job_seeker') AND expires_at>now())
OR EXISTS(SELECT 1 FROM public.premium_entitlements WHERE user_id=_user_id AND starts_at<=now() AND expires_at>now())
OR EXISTS(SELECT 1 FROM public.career_trials WHERE user_id=_user_id AND starts_at<=now() AND expires_at>now())); $function$;