import assert from 'node:assert/strict';
import {test} from 'node:test';
import {stagingFirebase} from '../scripts/staging-config.mjs';

const live = 'addim-live-test';
const projectId = 'addim-stage-test';
const config = {
  projectId, authDomain: projectId+'.firebaseapp.com', apiKey: 'AIza'+'a'.repeat(35),
  appId: '1:1234:web:abc123', messagingSenderId: '1234',
};

test('requires explicit non-production settings and keeps only the expected public fields', () => {
  assert.deepEqual(stagingFirebase(JSON.stringify({...config, ignored: 'value'}), projectId, live),
    {...config, firestoreDatabaseId:'(default)'});
  assert.throws(()=>stagingFirebase(JSON.stringify(config), live, live), /separate Firebase project/);
  assert.throws(()=>stagingFirebase(undefined, projectId, live), /web app JSON/);
});

test('rejects project mismatch, foreign auth domains and non-default database IDs', () => {
  for (const override of [
    {projectId:live}, {authDomain:live+'.firebaseapp.com'}, {firestoreDatabaseId:'wrong'},
    {appId:'1:789:web:abc123'}, {apiKey:'not-a-web-key'}
  ]) assert.throws(()=>stagingFirebase(JSON.stringify({...config,...override}), projectId, live), /declared project/);
});
