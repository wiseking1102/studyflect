# StudyFlect brand and deployment notes

## Product identity

- Product name: StudyFlect
- Code constant: `PRODUCT_NAME` in `src/config/brand.ts`
- Legal display name: StudyFlect
- Positioning: a private practice platform for Nigerian UTME candidates.
- Promise: Practise like it is exam day. Learn from every mistake.

Use the central brand constants for user-facing product names. Do not hard-code the product name in components.

## Domain migration

The current production hostname is still `uniprep-tau.vercel.app`. It remains in the Vercel domain configuration, `NEXT_PUBLIC_SITE_URL`, and Supabase Auth redirect settings so existing links and authentication flows are not broken.

Do not replace these values with a guessed StudyFlect domain. Once the chosen StudyFlect domain is connected to Vercel:

1. Set `NEXT_PUBLIC_SITE_URL` to the verified HTTPS domain in Vercel Production and Preview environments as appropriate.
2. Add the new domain and required wildcard redirect to Supabase Authentication URL Configuration.
3. Update `site_url` and `additional_redirect_urls` in `supabase/config.toml`, then deploy the Auth configuration.
4. Verify sign-up confirmation, sign-in, recovery, Open Graph metadata, canonical URLs and sitemap.
5. Keep the old hostname as a redirect or alias until traffic and saved links have migrated.

The Supabase project reference and API URL are infrastructure identifiers, not brand names. Keep the existing project and keys.
