CREATE OR REPLACE FUNCTION public.admin_list_accounts()
RETURNS TABLE (id uuid, email text, created_at timestamptz, confirmed boolean, last_sign_in_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT u.id, u.email::text, u.created_at, (u.email_confirmed_at IS NOT NULL), u.last_sign_in_at
  FROM auth.users u
  WHERE public.has_role(auth.uid(), 'admin'::public.app_role)
  ORDER BY u.created_at DESC
  LIMIT 1000;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_list_accounts() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_accounts() TO authenticated, service_role;

COMMENT ON TABLE public.lifetime_codes IS 'DEPRECATED: Premium is tied to a customer account; purchases are read from Stripe by account id.';
COMMENT ON TABLE public.lifetime_devices IS 'DEPRECATED: device activation replaced by customer accounts.';