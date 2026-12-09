import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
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
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
