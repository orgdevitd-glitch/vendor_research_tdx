import { google } from 'googleapis';
import { env } from '../../config/env.js';
import { AppError } from '../../lib/AppError.js';

type GoogleAuthClient =
  | InstanceType<typeof google.auth.GoogleAuth>
  | InstanceType<typeof google.auth.OAuth2>;

export async function getGoogleAuth(scopes: string[]): Promise<GoogleAuthClient> {
  if (env.GOOGLE_APPLICATION_CREDENTIALS) {
    return new google.auth.GoogleAuth({
      keyFile: env.GOOGLE_APPLICATION_CREDENTIALS,
      scopes,
    });
  }

  if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REFRESH_TOKEN) {
    const oauth2 = new google.auth.OAuth2(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET);
    oauth2.setCredentials({ refresh_token: env.GOOGLE_REFRESH_TOKEN });
    return oauth2;
  }

  throw new AppError('GOOGLE_AUTH_MISCONFIGURED', 'Google credentials не настроены', 503, {
    retryable: false,
  });
}
