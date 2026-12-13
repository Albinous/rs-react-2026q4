export function isSameLocation(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}
