import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prototypeCsv, prototypeGeoJson, samplePlaces } from '../src/lib/placeExport.ts';

const item = { id: 1, name: '=sample "name"', addr: 'Baku, AZ', lat: 40.37, lng: 49.81, features: ['lift', 'unknown-field'] };

test('GeoJSON labels seed data and uses longitude, latitude order', () => {
  const data = prototypeGeoJson([item]);
  assert.deepEqual(data.features[0].geometry.coordinates, [49.81, 40.37]);
  assert.deepEqual(data.features[0].properties.accessFeatures, ['lift']);
  assert.equal(data.features[0].properties.verificationStatus, 'unverified');
  assert.equal(data.features[0].properties.verifiedOn, null);
});

test('CSV quotes labels, safely serializes text, and excludes invalid locations', () => {
  const csv = prototypeCsv([item, {...item, id: 2, lat: 91}]);
  assert.match(csv, /"'=sample ""name"""/);
  assert.match(csv, /"Baku, AZ"/);
  assert.equal(samplePlaces([item, {...item, lat: 91}]).length, 1);
});
