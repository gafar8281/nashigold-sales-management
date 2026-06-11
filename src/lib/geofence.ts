type Coords = { lat: number; lng: number };

export const BRANCH_LOCATIONS: Record<string, Coords> = {
  H1: { lat: 25.373232, lng: 49.588916 },
  H2: { lat: 25.373232, lng: 49.588916 },
  H3: { lat: 25.373232, lng: 49.588916 },
  H4: { lat: 25.373232, lng: 49.588916 },
  H5: { lat: 25.373232, lng: 49.588916 },
  H6: { lat: 25.373232, lng: 49.588916 },
  M1: { lat: 25.411866, lng: 49.5887 },
  M2: { lat: 25.411866, lng: 49.5887 },
  M3: { lat: 25.396805, lng: 49.575724 },
  M4: { lat: 25.388439, lng: 49.54645 },
  D1: { lat: 26.442575, lng: 50.068932 },
  D2: { lat: 26.442575, lng: 50.068932 },
  D3: { lat: 26.27751, lng: 50.190231 },
  D5: { lat: 27.134621, lng: 49.566679 },
};

const GEOFENCE_RADIUS_M = 150;

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function checkGeofence(branch: string, lat: number, lng: number): boolean {
  const location = BRANCH_LOCATIONS[branch.toUpperCase()];
  if (!location) return false;
  return haversineDistance(lat, lng, location.lat, location.lng) <= GEOFENCE_RADIUS_M;
}
