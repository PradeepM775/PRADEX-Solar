# PRADEX SOLAR – configured website package

This package is pre-configured with the Google Sheet, Google Drive folder and Apps Script Web App URL you supplied. No Firebase or paid database is used.

## Files
- `index.html`, `products.html`, `about.html`, `contact.html` – public website
- `admin/index.html` – admin dashboard
- `assets/` – CSS and JavaScript
- `apps-script/Code.gs` – Google Apps Script backend

## 1. Google Apps Script (important)
The `Code.gs` file already contains your Sheet ID and Drive Folder ID. Open the Apps Script project connected to your Sheet, replace its existing code with this `apps-script/Code.gs`, and save.

Then select `setupSheets` and click Run once. Approve Google permissions. This creates the required tabs and headers: Products, Categories, Enquiries, Banners, About, Settings and Admins. Add your Google account email to `Admins` with Role `ADMIN` and Status `ACTIVE`.

Because the backend code has changed, create a new deployment version: Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy. Keep it as Web app, Execute as Me, access Anyone. The existing URL is already set in `assets/js/config.js`; if the URL changes, update it there too.

## 2. Google sign-in for admin
The admin dashboard uses Google sign-in to protect editing actions. A Google OAuth Client ID is still required (this is a free Google configuration, not another hosting/database service). Create a Web application OAuth Client ID in Google Cloud Console, add your GitHub Pages origin under Authorized JavaScript origins, then paste the same Client ID into:
- `assets/js/config.js` → `GOOGLE_CLIENT_ID`
- `apps-script/Code.gs` → `GOOGLE_CLIENT_ID`

Do not publish passwords or private secrets in GitHub. The Client ID is designed to be public.

## 3. Upload to GitHub Pages
Extract this ZIP. Upload the contents (not the ZIP itself) to the root of a GitHub repository. In Settings → Pages, choose Deploy from a branch, `main`, `/ (root)`, then Save.

## 4. Test the API
Open the configured Apps Script Web App URL with `?action=products` appended. Expected first-run response after `setupSheets` is similar to `{"ok":true,"products":[]}`. If it returns an error, check the Apps Script execution log and deployment version.

## Notes
- The public website reads published products from Google Sheets.
- Product images uploaded in Admin are stored in the configured Drive folder.
- Customer enquiries are stored in the Enquiries sheet.
- Admin changes require Google sign-in and an ACTIVE ADMIN email in the Admins tab.
- Before launch, replace sample business contact details and starter text with your real details.
