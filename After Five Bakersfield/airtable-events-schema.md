# Airtable event source

The public site reads Airtable server-side. Keep these fields in the `Events` table (or update the environment variables to match another table/view):

| Field | Type | Public? |
| --- | --- | --- |
| Event name | Single line text | yes |
| Category | Single select: Networking, Arts & Social, Volunteering | yes |
| Start | Date with time | yes |
| End | Date with time | yes |
| Venue | Single line text | yes |
| Address | Single line text | yes |
| Cost | Single line text | yes |
| Nonmembers | Single line text | yes |
| Coming alone | Long text | yes |
| Organizer | Single line text | yes |
| Organizer URL | URL | yes |
| Status | Single select: Needs review, Approved, Canceled | no; server filters it |
| Source event ID | Single line text | no; use for deduplication |
| Source URL | URL | no; review provenance |
| Internal review notes | Long text | no; never returned by the API route |

Configure these production secrets in Sites: `AIRTABLE_PAT`, `AIRTABLE_BASE_ID`, and `AIRTABLE_TABLE_NAME`. `AIRTABLE_VIEW` is optional. The token should be a scoped Airtable personal access token with read-only access to the selected base/table.
