export interface GeocodingOptions {
  country?: string;
  limit?: number;
  types?: string;
  language?: string;
}
export interface MapboxGeometry {
  type: string;
  coordinates: [number, number];
}

export interface MapboxProperties {
  name?: string;
  address?: string;
  category?: string;
  maki?: string;
}

export interface MapboxFeature {
  id: string;
  type: "Feature";
  place_type: string[];
  relevance: number;
  properties: MapboxProperties;
  text: string;
  place_name: string;
  center: [number, number];
  geometry: MapboxGeometry;
  context?: Array<{
    id: string;
    text: string;
    short_code?: string;
  }>;
}

export interface MapboxResponse {
  type: "FeatureCollection";
  query: string[];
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
      types = "place,poi,address",
      language = "en",
    } = options;

    const params = new URLSearchParams({
      access_token: this.accessToken,
      country,
      limit: limit.toString(),
      language,
    });

    if (proximity) {
      params.append(
        "proximity",
        `${proximity.longitude},${proximity.latitude}`
      );
    }

    // Filter by types if specified
    if (types && types !== "poi") {
      params.append("types", types);
    }

    // Use v5 API which is more stable
    const encodedQuery = encodeURIComponent(query);
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodedQuery}.json?${params}`
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Mapbox API Error:", response.status, errorText);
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
    const { country = "DE", limit = 20, types = "place,poi,address" } = options;

    const params = new URLSearchParams({
      access_token: this.accessToken,
      country,
      limit: limit.toString(),
      bbox: `${bounds.west},${bounds.south},${bounds.east},${bounds.north}`,
    });

    if (types) {
      params.append("types", types);
    }

    const encodedQuery = encodeURIComponent(query);
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodedQuery}.json?${params}`
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Mapbox API Error:", response.status, errorText);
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
    const { types = "place,poi,address", language = "en" } = options;

    const params = new URLSearchParams({
      access_token: this.accessToken,
      language,
    });

    if (types) {
      params.append("types", types);
    }

    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?${params}`
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Mapbox API Error:", response.status, errorText);
      throw new Error(`Reverse geocoding API error: ${response.status}`);
    }

    const data: MapboxResponse = await response.json();
    return data.features || [];
  }
}

export const geocodingService = new GeocodingService(
  import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || ""
);
