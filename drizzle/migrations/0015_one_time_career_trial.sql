CREATE TABLE public.career_trials (user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, starts_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL DEFAULT now() + interval '14 days', CHECK (expires_at = starts_at + interval '14 days'));
GRANT SELECT ON public.career_trials TO authenticated;
GRANT ALL ON public.career_trials TO service_role;
ALTER TABLE public.career_trials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own trial readable" ON public.career_trials FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE OR REPLACE FUNCTION public.start_career_trial() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
PERFORM pg_advisory_xact_lock(hashtext('trial:' || auth.uid()::text));
IF EXISTS (SELECT 1 FROM public.eligibility_declarations WHERE user_id=auth.uid() AND (free_used OR (declared AND status='pending'))) OR EXISTS (SELECT 1 FROM public.premium_entitlements WHERE user_id=auth.uid()) THEN RAISE EXCEPTION 'TRIAL_NOT_AVAILABLE'; END IF;
INSERT INTO public.career_trials(user_id) VALUES(auth.uid()) ON CONFLICT(user_id) DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.start_career_trial() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_career_trial() TO authenticated;
CREATE OR REPLACE FUNCTION public.has_full_access(_user_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
SELECT (auth.uid() IS NULL OR _user_id=auth.uid()) AND (
EXISTS(SELECT 1 FROM public.eligibility_declarations WHERE user_id=_user_id AND declared AND status='approved' AND category IN ('fresh_graduate','first_time_job_seeker') AND expires_at>now())
OR EXISTS(SELECT 1 FROM public.premium_entitlements WHERE user_id=_user_id AND starts_at<=now() AND expires_at>now())
OR EXISTS(SELECT 1 FROM public.career_trials WHERE user_id=_user_id AND starts_at<=now() AND expires_at>now())); $$;
REVOKE ALL ON FUNCTION public.has_full_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_full_access(uuid) TO authenticated,service_role;