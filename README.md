# AyaOba Alase Admin

Internal admin web app for AyaOba Alase fashion business.

## Features

- 📊 **Dashboard**: Overview with charts and key metrics
- 👥 **Clients**: CRUD operations for client management
- 📦 **Orders**: Order tracking with 10-stage workflow
- 💰 **Finances**: Income, expenses, and profit tracking
- ⚙️ **Settings**: Admin account management
- 📱 **PWA**: Installable as a Progressive Web App
- 📄 **PDF Generation**: Invoice and receipt generation

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS v4
- **Animations**: Framer Motion
- **Charts**: Recharts
- **PDF**: pdf-lib

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```
NEXT_PUBLIC_ADMIN_USERNAME=admin
NEXT_PUBLIC_ADMIN_PASSWORD=admin123
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Login

- Username: `admin`
- Password: `admin123`

(Change these in your `.env.local` file)

## Project Structure

```
app/
  (auth)/          # Authentication pages
    login/
  (dashboard)/     # Protected dashboard pages
    dashboard/
    clients/
    orders/
    finances/
    settings/
components/        # Reusable components
lib/              # Utility functions
  auth.ts         # Authentication helpers
  sheets.ts       # Google Sheets API (placeholder)
  drive.ts        # Google Drive API (placeholder)
  pdf.ts          # PDF generation
  types.ts        # TypeScript types
public/           # Static assets
  manifest.json   # PWA manifest
  sw.js          # Service worker
```

## Mobile Navigation

The app includes a mobile-friendly hamburger menu:
- **Desktop**: Sidebar is always visible on the left
- **Mobile**: Hamburger menu button in top-left corner opens a slide-in sidebar
- Menu automatically closes when navigating to a new page

## Google Sheets Integration

The app is ready to connect to Google Sheets! See the documentation:

- **[Google Sheets Setup Guide](docs/GOOGLE_SHEETS_SETUP.md)** - Complete setup instructions
- **[Google Sheets Example](docs/GOOGLE_SHEETS_EXAMPLE.md)** - Quick start guide
- **[API Usage Guide](docs/API_USAGE.md)** - How to use the API routes

### Quick Setup:

1. Install dependencies: `npm install googleapis` (already done)
2. Create Google Cloud project and enable Sheets API
3. Create service account and download credentials JSON
4. Create Google Sheet with tabs: Orders, Clients, Expenses
5. Share sheet with service account email
6. Add to `.env.local`:
   ```
   GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id
   GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
   ```

### Production Deployment

For production (Vercel, Netlify, etc.), you **cannot** upload the `google-credentials.json` file. Instead:

1. Copy the entire JSON content from `google-credentials.json`
2. Add it as an environment variable: `GOOGLE_CREDENTIALS_JSON` (paste the entire JSON as one line)
3. Also add: `GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id`

**See [Production Credentials Guide](docs/PRODUCTION_QUICK_START.md) for detailed instructions.**

The API routes are already set up at `/api/clients`, `/api/orders`, `/api/expenses`, and `/api/finances`.

## Next Steps

1. **Connect Google Sheets API**: Follow the setup guide in `docs/GOOGLE_SHEETS_SETUP.md`
2. **Connect Google Drive API**: Implement image upload in `lib/drive.ts`
3. **Add PWA Icons**: Create `icon-192.png` and `icon-512.png` in `public/`
4. **Enhance Security**: Move authentication to server-side API routes

## Brand Colors

- Primary: `#C8B39B`
- Secondary: `#7EBADA`
- Background: `#F8EFE5`

## Typography

- Headers: Playfair Display (serif)
- Body: Inter (sans-serif)
