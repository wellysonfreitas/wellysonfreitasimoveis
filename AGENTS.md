# Project architecture

- Keep the portfolio in one typed module backed by the existing JSON records; all search, routes, related properties and totals must use that same list to prevent inconsistencies.
- Store segment overrides in `property_segments`, with public reads and privileged edits through Cloud; changing classification must not require changing application code.
- Submit public leads only through the validated, rate-limited `submit_lead` RPC; the leads table is private to the Cloud project owner and never readable by site visitors.
- Use `BrandLogo` as the single brand asset entry point and adapt its contrast to header state; keep the supplied wordmark consistent throughout the site.
- Generate per-property static metadata documents at build time for static hosts; browser metadata alone is not sufficient for sharing crawlers.