CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text,
  contact_method text NOT NULL,
  contact_value text NOT NULL,
  property_id text,
  message text,
  consent boolean NOT NULL,
  status text NOT NULL DEFAULT 'new',
  CONSTRAINT leads_name_length CHECK (
    name IS NULL OR char_length(btrim(name)) BETWEEN 1 AND 80
  ),
  CONSTRAINT leads_contact_method_valid CHECK (
    contact_method IN ('phone', 'zalo', 'messenger', 'whatsapp', 'viber')
  ),
  CONSTRAINT leads_contact_value_length CHECK (
    char_length(btrim(contact_value)) BETWEEN 1 AND 120
  ),
  CONSTRAINT leads_property_id_length CHECK (
    property_id IS NULL OR char_length(btrim(property_id)) BETWEEN 1 AND 100
  ),
  CONSTRAINT leads_message_length CHECK (
    message IS NULL OR char_length(btrim(message)) BETWEEN 1 AND 500
  ),
  CONSTRAINT leads_consent_required CHECK (consent IS TRUE),
  CONSTRAINT leads_status_valid CHECK (
    status IN ('new', 'contacted', 'closed', 'spam')
  )
);

CREATE INDEX leads_created_at_idx
  ON public.leads (created_at DESC);

CREATE INDEX leads_status_created_at_idx
  ON public.leads (status, created_at DESC);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads FORCE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.leads
  FROM PUBLIC, anon, authenticated, service_role;

GRANT INSERT (
  name,
  contact_method,
  contact_value,
  property_id,
  message,
  consent
)
ON TABLE public.leads
TO service_role;
