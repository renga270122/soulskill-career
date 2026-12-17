-- 1. Sign-up never grants a role from user-supplied metadata.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'));
  INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'candidate'::public.app_role);
  RETURN new;
END; $$;

-- 2. Role checks answer only about the caller (trusted backend sessions have no caller id).
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
      AND (auth.uid() IS NULL OR _user_id = auth.uid())
  )
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 3. Plan checks answer only about the caller.
CREATE OR REPLACE FUNCTION public.has_full_access(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (auth.uid() IS NULL OR _user_id = auth.uid()) AND (
    EXISTS (SELECT 1 FROM public.eligibility_declarations WHERE user_id = _user_id AND declared AND expires_at > now())
    OR EXISTS (SELECT 1 FROM public.premium_entitlements WHERE user_id = _user_id AND starts_at <= now() AND expires_at > now())
  );
$$;
REVOKE ALL ON FUNCTION public.has_full_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_full_access(uuid) TO authenticated, service_role;

-- 4. Basic-plan resume limits enforced on direct writes too.
CREATE OR REPLACE FUNCTION public.enforce_resume_plan_limits()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_full_access(auth.uid()) THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.design_key NOT IN ('classic','modern') THEN
      RAISE EXCEPTION 'PREMIUM_TEMPLATE_REQUIRED' USING ERRCODE = '42501';
    END IF;
    PERFORM pg_advisory_xact_lock(hashtext('resume_limit:' || NEW.user_id::text));
    IF (SELECT count(*) FROM public.resumes WHERE user_id = NEW.user_id) >= 1 THEN
      RAISE EXCEPTION 'RESUME_LIMIT_REACHED' USING ERRCODE = '42501';
    END IF;
  ELSIF NEW.design_key IS DISTINCT FROM OLD.design_key AND NEW.design_key NOT IN ('classic','modern') THEN
    RAISE EXCEPTION 'PREMIUM_TEMPLATE_REQUIRED' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.enforce_resume_plan_limits() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS resumes_plan_limits ON public.resumes;
CREATE TRIGGER resumes_plan_limits BEFORE INSERT OR UPDATE ON public.resumes
  FOR EACH ROW EXECUTE FUNCTION public.enforce_resume_plan_limits();