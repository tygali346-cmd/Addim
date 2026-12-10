export interface PrototypePlace {
  id: number;
  name: string;
  addr: string;
  lat: number;
  lng: number;
  features: string[];
}

const sampleFeatures = new Set(['rampa', 'lift', 'wc', 'parking']);

export function samplePlaces(places: readonly PrototypePlace[]) {
  return places.flatMap(place => {
    if (!Number.isFinite(place.lat) || Math.abs(place.lat) > 90 ||
        !Number.isFinite(place.lng) || Math.abs(place.lng) > 180) return [];
    return [{
      id: place.id,
      name: place.name,
      address: place.addr,
      countryCode: 'AZ',
      region: null,
      city: 'Baku',
      latitude: place.lat,
      longitude: place.lng,
      accessFeatures: place.features.filter(x => sampleFeatures.has(x)),
      source: 'Addim prototype fixtures',
      verificationStatus: 'unverified',
      verifiedOn: null
    }];
  });
}

export function prototypeGeoJson(places: readonly PrototypePlace[]) {
  return {
    type: 'FeatureCollection',
    features: samplePlaces(places).map(({latitude, longitude, ...properties}) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [longitude, latitude] },
      properties
    }))
  };
}

function cell(value: unknown) {
  let str = String(value ?? '');
  if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(str)) str = "'" + str;
  return '"' + str.replaceAll('"', '""') + '"';
}

export function prototypeCsv(places: readonly PrototypePlace[]) {
  const keys = ['id','name','address','countryCode','region','city','latitude','longitude','accessFeatures','source','verificationStatus','verifiedOn'] as const;
  return [keys.join(','), ...samplePlaces(places).map(place => keys.map(key => cell(
    Array.isArray(place[key]) ? place[key].join('|') : place[key]
  )).join(','))].join('\r\n');
}

/** Caller must pass only immutable repository fixtures, never user submissions. */
export function downloadPrototypePlaces(format: 'csv' | 'geojson', places: readonly PrototypePlace[]) {
  const contents = format === 'csv' ? '\uFEFF' + prototypeCsv(places) : JSON.stringify(prototypeGeoJson(places), null, 2);
  const blob = new Blob([contents], {type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/geo+json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `addim-unverified-sample-places.${format}`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
