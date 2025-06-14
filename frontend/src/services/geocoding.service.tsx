export interface GeocodingOptions {
  country?: string;
  limit?: number;
  types?: string;
  language?: string;
}

// Mapbox API response types
export interface MapboxGeometry {
  type: string;
  coordinates: [number, number];
}

export interface MapboxProperties {
  name?: string;
  full_address?: string;
  place_formatted?: string;
  category?: string;
  maki?: string;
}

export interface MapboxFeature {
  type: "Feature";
  geometry: MapboxGeometry;
  properties: MapboxProperties;
}

export interface MapboxResponse {
  type: "FeatureCollection";
  features: MapboxFeature[];
  attribution?: string;
}

export class GeocodingService {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  async searchPlaces(
    query: string,
    proximity?: { longitude: number; latitude: number },
    options: GeocodingOptions = {}
  ): Promise<MapboxFeature[]> {
    const {
      country = "DE",
      limit = 20,
      types = "poi",
      language = "de",
    } = options;

    const params = new URLSearchParams({
      // Fixed: was URLSearchParamas
      q: query,
      country,
      limit: limit.toString(),
      types,
      language,
      access_token: this.accessToken,
    });

    if (proximity) {
      params.append(
        "proximity",
        `${proximity.longitude},${proximity.latitude}`
      );
    }

    const response = await fetch(
      `https://api.mapbox.com/search/geocode/v6/forward?${params}`
    );

    if (!response.ok) {
      throw new Error(`Geocoding API error: ${response.status}`);
    }

    const data: MapboxResponse = await response.json();
    return data.features || [];
  }

  async searchPlacesInBounds(
    query: string,
    bounds: {
      west: number;
      south: number;
      east: number;
      north: number;
    },
    options: GeocodingOptions = {}
  ): Promise<MapboxFeature[]> {
    const { country = "DE", limit = 20, types = "poi" } = options;

    const params = new URLSearchParams({
      q: query,
      country,
      limit: limit.toString(),
      types,
      bbox: `${bounds.west},${bounds.south},${bounds.east},${bounds.north}`,
      access_token: this.accessToken,
    });

    const response = await fetch(
      `https://api.mapbox.com/search/geocode/v6/forward?${params}`
    );

    if (!response.ok) {
      throw new Error(`Geocoding API error: ${response.status}`);
    }

    const data: MapboxResponse = await response.json();
    return data.features || [];
  }

  async reverseGeocode(
    longitude: number,
    latitude: number,
    options: GeocodingOptions = {}
  ): Promise<MapboxFeature[]> {
    const { types = "place,poi", language = "en" } = options;

    const params = new URLSearchParams({
      longitude: longitude.toString(),
      latitude: latitude.toString(),
      types,
      language,
      access_token: this.accessToken,
    });

    const response = await fetch(
      `https://api.mapbox.com/search/geocode/v6/reverse?${params}`
    );

    if (!response.ok) {
      throw new Error(`Reverse geocoding API error: ${response.status}`);
    }

    const data: MapboxResponse = await response.json();
    return data.features || [];
  }
}

export const geocodingService = new GeocodingService(
  import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || ""
);
