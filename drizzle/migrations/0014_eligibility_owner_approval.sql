ALTER TABLE public.eligibility_declarations
  ADD COLUMN status text NOT NULL DEFAULT 'pending',
  ADD COLUMN free_used boolean NOT NULL DEFAULT false,
  ADD COLUMN reviewed_at timestamptz,
  ADD COLUMN reviewed_by uuid;
UPDATE public.eligibility_declarations SET status = 'approved', free_used = true, reviewed_at = now() WHERE declared AND expires_at > now();
ALTER TABLE public.eligibility_declarations
  ADD CONSTRAINT eligibility_declarations_status_check CHECK (status IN ('pending','approved','declined'));
CREATE INDEX eligibility_declarations_status_idx ON public.eligibility_declarations (status, declared_at DESC);

CREATE OR REPLACE FUNCTION public.declare_eligibility(_category text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cur public.eligibility_declarations%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF _category NOT IN ('fresh_graduate','first_time_job_seeker') THEN RAISE EXCEPTION 'INVALID_CATEGORY'; END IF;
  SELECT * INTO cur FROM public.eligibility_declarations WHERE user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO public.eligibility_declarations (user_id, category, declared, declared_at, expires_at, status)
    VALUES (auth.uid(), _category, true, now(), now(), 'pending');
  ELSIF cur.status = 'approved' AND cur.expires_at > now() THEN
    -- Still inside an approved free period: correct the category or restore a withdrawn declaration.
    UPDATE public.eligibility_declarations SET category = _category, declared = true WHERE user_id = auth.uid();
  ELSIF cur.free_used THEN
    RAISE EXCEPTION 'FREE_PERIOD_USED';
  ELSE
    UPDATE public.eligibility_declarations
    SET category = _category, declared = true, declared_at = now(), status = 'pending', expires_at = now(), reviewed_at = NULL, reviewed_by = NULL
    WHERE user_id = auth.uid();
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.declare_eligibility(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.declare_eligibility(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.has_full_access(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (auth.uid() IS NULL OR _user_id = auth.uid()) AND (
    EXISTS (SELECT 1 FROM public.eligibility_declarations WHERE user_id = _user_id AND declared AND status = 'approved' AND expires_at > now())
    OR EXISTS (SELECT 1 FROM public.premium_entitlements WHERE user_id = _user_id AND starts_at <= now() AND expires_at > now())
  );
$$;
REVOKE ALL ON FUNCTION public.has_full_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_full_access(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.review_eligibility(_user_id uuid, _approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'NOT_AUTHORISED' USING ERRCODE = '42501';
  END IF;
  IF _approve THEN
    UPDATE public.eligibility_declarations e
    SET status = 'approved', free_used = true, reviewed_at = now(), reviewed_by = auth.uid(), expires_at = now() + interval '90 days'
    WHERE e.user_id = _user_id AND e.declared AND e.status = 'pending' AND NOT e.free_used;
  ELSE
    UPDATE public.eligibility_declarations e
    SET status = 'declined', reviewed_at = now(), reviewed_by = auth.uid(), expires_at = now()
    WHERE e.user_id = _user_id AND e.status IN ('pending','approved');
  END IF;
  IF NOT FOUND THEN RAISE EXCEPTION 'NO_REQUEST'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.review_eligibility(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_eligibility(uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.list_eligibility_requests()
RETURNS TABLE (request_user_id uuid, full_name text, email text, category text, status text, declared_at timestamptz, expires_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'NOT_AUTHORISED' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT e.user_id, p.full_name, u.email::text, e.category, e.status, e.declared_at, e.expires_at
    FROM public.eligibility_declarations e
    JOIN public.profiles p ON p.id = e.user_id
    JOIN auth.users u ON u.id = e.user_id
    WHERE e.declared
    ORDER BY (e.status = 'pending') DESC, e.declared_at DESC
    LIMIT 200;
END $$;
REVOKE ALL ON FUNCTION public.list_eligibility_requests() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_eligibility_requests() TO authenticated;