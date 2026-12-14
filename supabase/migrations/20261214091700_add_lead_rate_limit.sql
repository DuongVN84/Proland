CREATE TABLE public.lead_rate_limits (
  ip_hash bytea PRIMARY KEY,
  window_started_at timestamptz NOT NULL,
  request_count integer NOT NULL,
  CONSTRAINT lead_rate_limits_hash_length CHECK (octet_length(ip_hash) = 32),
  CONSTRAINT lead_rate_limits_request_count CHECK (request_count BETWEEN 1 AND 9)
);

ALTER TABLE public.lead_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_rate_limits FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.lead_rate_limits
  FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION public.consume_lead_rate_limit(p_ip_hash bytea)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_request_count integer;
BEGIN
  IF p_ip_hash IS NULL OR pg_catalog.octet_length(p_ip_hash) <> 32 THEN
    RAISE EXCEPTION 'Invalid rate-limit key'
      USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.lead_rate_limits AS current_limit (
    ip_hash,
    window_started_at,
    request_count
  )
  VALUES (p_ip_hash, v_now, 1)
  ON CONFLICT (ip_hash) DO UPDATE
  SET
    window_started_at = CASE
      WHEN current_limit.window_started_at <= v_now - INTERVAL '15 minutes'
        THEN v_now
      ELSE current_limit.window_started_at
    END,
    request_count = CASE
      WHEN current_limit.window_started_at <= v_now - INTERVAL '15 minutes'
        THEN 1
      ELSE LEAST(current_limit.request_count + 1, 9)
    END
  RETURNING request_count INTO v_request_count;

  RETURN v_request_count <= 8;
END;
$function$;

REVOKE ALL PRIVILEGES
  ON FUNCTION public.consume_lead_rate_limit(bytea)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE
  ON FUNCTION public.consume_lead_rate_limit(bytea)
  TO service_role;
