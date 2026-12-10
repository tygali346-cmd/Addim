// A staging build must never silently fall back to the live Firebase config.
export function stagingFirebase(raw, expectedProject, productionProject) {
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(expectedProject ?? '') ||
      expectedProject === productionProject) {
    throw new Error('Set ADDIM_STAGING_PROJECT_ID to a separate Firebase project ID.');
  }
  let input;
  try { input = JSON.parse(raw ?? ''); } catch {
    throw new Error('Set ADDIM_STAGING_FIREBASE_JSON to the staging web app JSON config.');
  }
  if (input?.projectId !== expectedProject || input.authDomain !== expectedProject + '.firebaseapp.com' ||
      !/^AIza[A-Za-z0-9_-]{35}$/.test(input.apiKey ?? '') ||
      !/^\d+$/.test(input.messagingSenderId ?? '') ||
      !new RegExp('^1:' + input.messagingSenderId + ':web:[a-f0-9]+$').test(input.appId ?? '') ||
      (input.firestoreDatabaseId && input.firestoreDatabaseId !== '(default)')) {
    throw new Error('Staging needs the public / default Firebase web configuration for the declared project.');
  }
  const {projectId, authDomain, apiKey, appId, messagingSenderId} = input;
  return {projectId, authDomain, apiKey, appId, messagingSenderId, firestoreDatabaseId: '(default)'};
}
