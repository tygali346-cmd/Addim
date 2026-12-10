import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);
export const firestoreDatabaseId = firebaseConfig.firestoreDatabaseId;
const env = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;
const appCheckEnabled = env.VITE_APP_CHECK_ENABLED === 'true';
const siteKey = env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY?.trim();

// Register the public Enterprise site key before enabling this build flag.
export const appCheck = appCheckEnabled && siteKey
  ? initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(siteKey),
    isTokenAutoRefreshEnabled: true,
  })
  : null;
export const auth = getAuth(app);
