# PRADEX SOLAR v3
All supplied IDs are already configured. No additional OAuth client setup is needed if your existing GitHub origin is authorized.
1. Make a copy of your existing Google Sheet as a backup.
2. Replace Apps Script Code.gs with apps-script/Code.gs. Save, run setupSheets once, approve permissions. This adds missing headers and fills missing/duplicate IDs; existing rows are retained. Keep Admins email / ADMIN / ACTIVE.
3. Deploy > Manage deployments > Edit > New version > Deploy (execute as Me, access Anyone). Keep the existing /exec URL. If it changes, update config.js.
4. Upload index.html, products.html, about.html, contact.html, config.js, site.js, style.css and admin folder to the root of your existing GitHub repository. Replace old versions. Do not upload apps-script folder to public hosting; it is for Apps Script only.
5. Open GitHub Pages, hard refresh. Test admin sign-in, add a category, add a product with Published status, upload an image, edit it, and check public catalogue. Public cache can be up to 60 seconds old for direct Sheet edits; admin changes invalidate server cache.
6. Test contact enquiry and check Enquiries tab. If a write times out, check Sheet before retrying to avoid duplicates.

Notes: Public pages show starter content immediately, use a last-known local catalogue and refresh in background. The first live request can still take time due to Apps Script. Google Drive thumbnails depend on public sharing policy. Admin settings are generic key/value records; not every setting has a visual effect. Extra homepage FAQ and process sections are static starter copy. No payment system. No live deployment or account testing was performed. CSV import can partially succeed if a later row is invalid. Backup is JSON export, not automatic restore. Never share OAuth client secret. Syntax checks are not end-to-end tests.
