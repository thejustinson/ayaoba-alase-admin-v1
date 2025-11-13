# Production Credentials - Quick Start

## The Problem
You can't upload `google-credentials.json` to production, but you need the credentials to access Google Sheets.

## The Solution
Store the JSON content as an **environment variable** instead of a file.

---

## Step-by-Step Setup

### 1. Get Your JSON Content

Open `google-credentials.json` and copy the **entire contents** (it's one JSON object).

### 2. For Local Development (`.env.local`)

Keep using the file path:
```env
GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id
```

### 3. For Production (Vercel/Netlify/etc.)

Add as environment variable:

**Option A: Single Line JSON**
1. Copy entire JSON from `google-credentials.json`
2. Remove all line breaks (make it one line)
3. In your platform's environment variables:
   - **Key**: `GOOGLE_CREDENTIALS_JSON`
   - **Value**: Paste the one-line JSON
   - **Environment**: Production, Preview, Development

**Option B: Use a JSON Minifier**
```bash
# Online tool: https://jsonformatter.org/json-minify
# Or use Node.js:
node -e "console.log(JSON.stringify(require('./google-credentials.json')))"
```

### 4. Environment Variables Summary

**Local (`.env.local`):**
```env
GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id
```

**Production (Platform Settings):**
```env
GOOGLE_CREDENTIALS_JSON={"type":"service_account","project_id":"...","private_key":"..."}
GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id
```

---

## Platform-Specific Instructions

### Vercel
1. Go to: Project → Settings → Environment Variables
2. Add `GOOGLE_CREDENTIALS_JSON` with your JSON (one line)
3. Add `GOOGLE_SHEETS_SPREADSHEET_ID` with your sheet ID
4. Select all environments (Production, Preview, Development)
5. Redeploy

### Netlify
1. Go to: Site Settings → Environment Variables
2. Add `GOOGLE_CREDENTIALS_JSON` with your JSON (one line)
3. Add `GOOGLE_SHEETS_SPREADSHEET_ID` with your sheet ID
4. Redeploy

### Railway
1. Go to: Project → Variables
2. Add `GOOGLE_CREDENTIALS_JSON` with your JSON (one line)
3. Add `GOOGLE_SHEETS_SPREADSHEET_ID` with your sheet ID
4. Redeploy

---

## How It Works

The code in `lib/sheets.ts` now checks for credentials in this order:

1. **First**: Looks for `GOOGLE_CREDENTIALS_JSON` (environment variable) - **Production**
2. **Second**: Looks for `GOOGLE_APPLICATION_CREDENTIALS` (file path) - **Local**

This means:
- ✅ Local development: Uses the file (easier)
- ✅ Production: Uses environment variable (secure, no file needed)

---

## Testing

After setting up:

1. **Local**: Should work with `google-credentials.json` file
2. **Production**: Should work with `GOOGLE_CREDENTIALS_JSON` environment variable

If you get errors:
- Check that the JSON is valid (no syntax errors)
- Ensure environment variable is set in your platform
- Verify the service account has access to your Google Sheet

---

## Security Reminders

✅ **Never commit** `google-credentials.json` to git  
✅ **Always use** environment variables in production  
✅ **Rotate credentials** if they're ever exposed  
✅ **Use least privilege** (only grant necessary permissions)

---

## Example: Converting JSON to One Line

**Before (multi-line):**
```json
{
  "type": "service_account",
  "project_id": "my-project",
  "private_key": "-----BEGIN PRIVATE KEY-----\n..."
}
```

**After (one line for environment variable):**
```json
{"type":"service_account","project_id":"my-project","private_key":"-----BEGIN PRIVATE KEY-----\n..."}
```

You can use online tools like [JSON Minifier](https://jsonformatter.org/json-minify) or just remove all line breaks manually.

