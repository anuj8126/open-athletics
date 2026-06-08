/**
 * Converts a raw Strava activity type into a readable label.
 *
 * Strava types are usually PascalCase (e.g. `WeightTraining`).
 * This splits them into space-separated, capitalized words.
 *
 * @param type - The raw activity type from Strava.
 * @returns A title-cased label like `Weight Training`.
 */
export function formatActivityType(type: string): string {
  if (!type) return '';

  return type
    .trim()
    .replace(/[_-]+/g, ' ')
    // Add a space between lowercase/digit and uppercase (PascalCase split).
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    // Split acronyms from the following word, e.g. EBikeRide -> E Bike Ride.
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
