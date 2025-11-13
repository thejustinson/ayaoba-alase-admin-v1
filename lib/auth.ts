// Client-side authentication helper
// In production, this should be replaced with proper server-side authentication
export function verifyCredentials(username: string, password: string): boolean {
  // For MVP, we'll use a simple check
  // In production, this should call an API route that checks against env variables
  const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123';
  
  return username === adminUsername && password === adminPassword;
}

