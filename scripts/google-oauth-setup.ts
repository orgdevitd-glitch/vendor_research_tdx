/**
 * Interactive helper for Google OAuth refresh token setup.
 * Prefer a service account for Sheets/Drive in production.
 */
import { google } from 'googleapis';
import { createServer } from 'node:http';
import { env } from '../server/config/env.js';

async function main() {
  console.log(`
Vendor Scope — Google OAuth setup
=================================
Required scopes:
  - https://www.googleapis.com/auth/spreadsheets
  - https://www.googleapis.com/auth/drive.file
  - https://www.googleapis.com/auth/documents
  - https://www.googleapis.com/auth/gmail.send (optional notifications)

Preferred production path: service account JSON via GOOGLE_APPLICATION_CREDENTIALS
and share the spreadsheet/Drive folder with the service account email.

OAuth desktop/web refresh-token path uses:
  GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET → GOOGLE_REFRESH_TOKEN
`);

  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    console.log('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env, then re-run.');
    console.log('Or skip and use a service account instead.');
    process.exit(0);
  }

  const redirectUri = 'http://127.0.0.1:53682/oauth2callback';
  const oauth2 = new google.auth.OAuth2(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET, redirectUri);
  const url = oauth2.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/documents',
      'https://www.googleapis.com/auth/gmail.send',
    ],
  });

  console.log('Open this URL in a browser:\n');
  console.log(url);
  console.log('\nWaiting for callback on', redirectUri);

  await new Promise<void>((resolve, reject) => {
    const server = createServer(async (req, res) => {
      try {
        const u = new URL(req.url ?? '/', redirectUri);
        const code = u.searchParams.get('code');
        if (!code) {
          res.writeHead(400);
          res.end('Missing code');
          return;
        }
        const { tokens } = await oauth2.getToken(code);
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('OK — you can close this tab. Check the terminal for GOOGLE_REFRESH_TOKEN.');
        console.log('\nGOOGLE_REFRESH_TOKEN=');
        console.log(tokens.refresh_token ?? '(no refresh_token — revoke app access and retry with prompt=consent)');
        server.close();
        resolve();
      } catch (err) {
        reject(err);
      }
    });
    server.listen(53682, '127.0.0.1');
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
