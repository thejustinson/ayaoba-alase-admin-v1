# Production Credentials Setup

## The Problem

The `google-credentials.json` file contains sensitive credentials and should **never** be committed to git or uploaded to public repositories. However, we need these credentials in production to access Google Sheets.

## Solutions

### Option 1: Environment Variables (Recommended for Most Platforms)

Store the entire JSON content as an environment variable. This works on:
- Vercel
- Netlify
- Railway
- Render
- Most cloud platforms

#### Setup:

1. **Get the JSON content:**
   ```bash
   cat google-credentials.json
   ```

2. **Copy the entire JSON content** (it's one long string)

3. **Add to your platform's environment variables:**
   - **Vercel**: Project Settings → Environment Variables
   - **Netlify**: Site Settings → Environment Variables
   - Add variable: `GOOGLE_CREDENTIALS_JSON` (paste the entire JSON)

4. **Update your code** to read from the environment variable (see below)

#### Advantages:
- ✅ Works on all platforms
- ✅ No file system needed
- ✅ Secure (encrypted at rest)
- ✅ Easy to rotate

---

### Option 2: Google Cloud Secret Manager (Best for GCP)

If you're deploying on Google Cloud Platform:

1. Store credentials in Secret Manager
2. Access via Secret Manager API
3. More secure and integrated

#### Setup:
```bash
# Create secret
gcloud secrets create google-credentials --data-file=google-credentials.json

# Grant access
gcloud secrets add-iam-policy-binding google-credentials \
  --member="serviceAccount:YOUR_SERVICE_ACCOUNT" \
  --role="roles/secretmanager.secretAccessor"
```

---

### Option 3: Platform-Specific Secret Management

#### Vercel
- Use Vercel's Environment Variables
- Or use Vercel Secrets (for sensitive data)

#### AWS
- Use AWS Secrets Manager
- Or AWS Systems Manager Parameter Store

#### Azure
- Use Azure Key Vault

---

## Implementation: Using Environment Variables

Update `lib/sheets.ts` to support both file and environment variable:

```typescript
async function getSheetsClient() {
  if (sheets) return sheets;

  try {
    let credentials;
    
    // Option 1: Read from environment variable (production)
    if (process.env.GOOGLE_CREDENTIALS_JSON) {
      credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS_JSON);
    }
    // Option 2: Read from file (local development)
    else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      const fs = require('fs');
      const credsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
      credentials = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
    }
    else {
      throw new Error('Google credentials not configured');
    }

    const auth = new google.auth.GoogleAuth({
      credentials: credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const authClient = await auth.getClient();
    sheets = google.sheets({ version: 'v4', auth: authClient as any });
    return sheets;
  } catch (error) {
    console.error('Error initializing Google Sheets client:', error);
    throw error;
  }
}
```

---

## Environment Variables Setup

### Local Development (`.env.local`):
```env
# Use file path for local development
GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id
```

### Production (Platform Environment Variables):
```env
# Use JSON content as environment variable
GOOGLE_CREDENTIALS_JSON={"type":"service_account","project_id":"...","private_key":"..."}
GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id
```

---

## Step-by-Step: Vercel Example

1. **Get your JSON content:**
   ```bash
   cat google-credentials.json
   ```

2. **Go to Vercel Dashboard:**
   - Your Project → Settings → Environment Variables

3. **Add Variables:**
   - **Key**: `GOOGLE_CREDENTIALS_JSON`
   - **Value**: Paste entire JSON (one line)
   - **Environment**: Production, Preview, Development (select all)

4. **Add Sheet ID:**
   - **Key**: `GOOGLE_SHEETS_SPREADSHEET_ID`
   - **Value**: Your sheet ID
   - **Environment**: All

5. **Redeploy** your application

---

## Security Best Practices

1. ✅ **Never commit** `google-credentials.json` to git
2. ✅ Add to `.gitignore`:
   ```
   google-credentials.json
   .env.local
   .env
   ```
3. ✅ Use environment variables in production
4. ✅ Rotate credentials periodically
5. ✅ Use least privilege (only grant necessary permissions)
6. ✅ Monitor access logs in Google Cloud Console

---

## Troubleshooting

### "Credentials not found" in production
- Verify `GOOGLE_CREDENTIALS_JSON` is set in your platform
- Check that the JSON is valid (no line breaks if pasted)
- Ensure environment variable is available in the deployment environment

### "Permission denied"
- Verify service account email has access to the Google Sheet
- Check that the service account has the correct permissions

### "Invalid JSON"
- Ensure the entire JSON is on one line when using environment variables
- Or use a JSON minifier before pasting

---

## Alternative: OAuth2 (User-Based Auth)

If you want to avoid service accounts entirely, you can use OAuth2:
- User authenticates with their Google account
- App requests access to their Sheets
- More complex but no credentials to manage

This is better for multi-user scenarios but overkill for a single admin app.

