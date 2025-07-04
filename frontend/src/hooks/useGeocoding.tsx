import { geocodingService } from "@/services/geocoding.service";
import { useState, useCallback, useRef } from "react";

export interface MarkerData {
  longitude: number;
  latitude: number;
  sport: string;
  label?: string;
  description?: string;
  source?: "mapbox" | "osm";
}

interface Bounds {
  north: number;
  south: number;
  east: number;
  west: number;
  latitude: number;
  longitude: number;
}

interface UseSportVenuesReturn {
  venues: MarkerData[];
  loading: boolean;
  error: string | null;
  fetchVenues: (bounds: Bounds, selectedSportType?: string) => Promise<void>;
  clearVenues: () => void;
}

interface OSMTags {
  name?: string;
  leisure?: string;
  sport?: string;
  "addr:city"?: string;
  [key: string]: string | undefined;
}

interface OSMElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags: OSMTags;
}

interface OSMResponse {
  version: number;
  generator: string;
  elements: OSMElement[];
}

interface GeocodingResult {
  latitude: number;
  longitude: number;
  display_name: string;
  full_address?: string;
  place_name?: string;
}

interface UseGeocodingReturn {
  geocodeAddress: (address: string) => Promise<GeocodingResult | null>;
  reverseGeocode: (lat: number, lng: number) => Promise<GeocodingResult | null>;
  isGeocoding: boolean;
  geocodingError: string | null;
}

export const useSportVenues = (): UseSportVenuesReturn => {
  const [venues, setVenues] = useState<MarkerData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add cache and request control
  const cache = useRef<Map<string, { data: MarkerData[]; timestamp: number }>>(
    new Map()
  );
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastRequestTime = useRef<number>(0);

  const fetchVenues = useCallback(async (bounds: Bounds, selectedSportType?: string) => {
    const now = Date.now();
    if (now - lastRequestTime.current < 3000) {
      return;
    }
    lastRequestTime.current = now;

    const cacheKey = `${Math.round(bounds.north * 100)}-${Math.round(
      bounds.south * 100
    )}-${Math.round(bounds.east * 100)}-${Math.round(bounds.west * 100)}-${selectedSportType || 'all'}`;

    const cached = cache.current.get(cacheKey);
    if (cached && now - cached.timestamp < 600000) {
      setVenues(cached.data);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const osmVenues = await fetchOSMVenues(
        bounds,
        abortControllerRef.current.signal,
        selectedSportType
      );
      cache.current.set(cacheKey, { data: osmVenues, timestamp: now });

      setVenues(osmVenues);
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError(`Error fetching venues: ${err.message}`);
        console.error("Error fetching venues:", err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const clearVenues = useCallback(() => {
    setVenues([]);
    setError(null);
    cache.current.clear();
  }, []);

  return {
    venues,
    loading,
    error,
    fetchVenues,
    clearVenues,
  };
};

const fetchOSMVenues = async (
  bounds: Bounds,
  signal?: AbortSignal,
  selectedSportType?: string
): Promise<MarkerData[]> => {
  let sportFilter = "";
  if (selectedSportType && selectedSportType !== "General") {
    const sportMap: Record<string, string> = {
      Basketball: "basketball",
      Running: "running|athletics",
      Cycling: "cycling",
      Soccer: "football|soccer",
      Football: "football|soccer",
      Badminton: "badminton",
      Rugby: "rugby",
      Tennis: "tennis",
      "Table tennis": "table_tennis",
      Padel: "padel",
      Frisbee: "frisbee",
      Volleyball: "volleyball",
      Golf: "golf",
    };

    const osmSportName = sportMap[selectedSportType];
    if (osmSportName) {
      sportFilter = `["sport"~"^(${osmSportName})$"]`;
    }
  }
  
  const overpassQuery =
    selectedSportType && selectedSportType !== "General" && sportFilter
      ? `
    [out:json][timeout:20];
    (
      node["leisure"~"^(sports_centre|stadium|swimming_pool|pitch)$"]${sportFilter}["leisure"!="fitness_centre"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      node${sportFilter}["leisure"!="fitness_centre"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      way["leisure"~"^(sports_centre|stadium|swimming_pool|pitch)$"]${sportFilter}["leisure"!="fitness_centre"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      way${sportFilter}["leisure"!="fitness_centre"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
    );
    out center;
  `
      : `
    [out:json][timeout:20];
    (
      node["leisure"~"^(sports_centre|stadium|swimming_pool|pitch)$"]["leisure"!="fitness_centre"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      node["sport"~"^(basketball|running|athletics|cycling|football|soccer|badminton|rugby|tennis|table_tennis|padel|frisbee|volleyball|golf)$"]["leisure"!="fitness_centre"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      way["leisure"~"^(sports_centre|stadium|swimming_pool|pitch)$"]["leisure"!="fitness_centre"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      way["sport"~"^(basketball|running|athletics|cycling|football|soccer|badminton|rugby|tennis|table_tennis|padel|frisbee|volleyball|golf)$"]["leisure"!="fitness_centre"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
    );
    out center;
  `;

  try {
    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: overpassQuery,
      signal,
      headers: {
        "Content-Type": "text/plain",
      },
    });

    if (!response.ok) {
      if (response.status === 429) {
        console.warn("OSM API rate limited, trying again later...");
        throw new Error("Rate limited - please wait and try again");
      }
      throw new Error(`OSM API error: ${response.status}`);
    }

    const data: OSMResponse = await response.json();

    const venues = data.elements
      .map((element: OSMElement): MarkerData | null => {
        const lat = element.lat || element.center?.lat;
        const lon = element.lon || element.center?.lon;

        if (!lat || !lon) return null;

        const sport = determineSportTypeFromOSM(element.tags);
        const name = element.tags.name || `${sport} Venue`;

        return {
          longitude: lon,
          latitude: lat,
          sport: sport,
          label: name,
          description: `${
            element.tags.leisure || element.tags.sport || "Sport venue"
          } in ${element.tags["addr:city"] || "Germany"}`,
          source: "osm" as const,
        };
      })
      .filter((venue): venue is MarkerData => venue !== null);

    return removeDuplicatesVenues(venues);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }
    console.warn("Error fetching OSM venues:", error);
    throw new Error("Failed to fetch sport venues");
  }
};

const determineSportTypeFromOSM = (tags: OSMTags): string => {
  if (tags.sport) {
    const sportMap: Record<string, string> = {
      basketball: "Basketball",
      running: "Running",
      athletics: "Running",
      cycling: "Cycling",
      football: "Soccer",
      soccer: "Soccer",
      badminton: "Badminton",
      rugby: "Rugby",
      tennis: "Tennis",
      table_tennis: "Table tennis",
      padel: "Padel",
      frisbee: "Frisbee",
      volleyball: "Volleyball",
      golf: "Golf",
    };
    return sportMap[tags.sport.toLowerCase()] || "General";
  }

  if (tags.leisure) {
    const leisureMap: Record<string, string> = {
      sports_centre: "General",
      stadium: "Football",
      pitch: "Football",
      golf_course: "Golf",
      fitness_centre: "General",
    };
    return leisureMap[tags.leisure] || "General";
  }

  return "General";
};

export const useGeocoding = (): UseGeocodingReturn => {
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodingError, setGeocodingError] = useState<string | null>(null);

  const geocodeAddress = useCallback(
    async (address: string): Promise<GeocodingResult | null> => {
      if (!address.trim()) {
        return null;
      }

      setIsGeocoding(true);
      setGeocodingError(null);

      try {
        // Mapbox geocoding service
        const results = await geocodingService.searchPlaces(
          address,
          undefined,
          {
            country: "DE",
            limit: 1,
            types: "address,poi,address",
            language: "en",
          }
        );

        if (results && results.length > 0) {
          const result = results[0];
          const [longitude, latitude] = result.center;

          return {
            latitude,
            longitude,
            display_name: result.place_name || result.text || address,
            full_address: result.place_name,
            place_name: result.text,
          };
        } else {
          setGeocodingError("Address not found");
          return null;
        }
      } catch (error) {
        console.error("Geocoding error:", error);
        const errorMessage =
          error instanceof Error ? error.message : "Failed to geocode address";
        setGeocodingError(errorMessage);
        return null;
      } finally {
        setIsGeocoding(false);
      }
    },
    []
  );

  const reverseGeocode = useCallback(
    async (lat: number, lng: number): Promise<GeocodingResult | null> => {
      setIsGeocoding(true);
      setGeocodingError(null);
      try {
        const response = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${
            import.meta.env.VITE_MAPBOX_ACCESS_TOKEN
          }&types=address,poi&language=en&country=DE&limit=1`
        );

        if (!response.ok) {
          throw new Error(`Geocoding API error: ${response.status}`);
        }
        const data = await response.json();

        if (data.features && data.features.length > 0) {
          const result = data.features[0];

          return {
            latitude: lat,
            longitude: lng,
            display_name:
              result.place_name || result.text || "Unknown location",
            full_address: result.place_name,
            place_name: result.text,
          };
        } else {
          return await fallbackReverseGeocode(lat, lng);
        }
      } catch (error) {
        console.error("Reverse geocoding error:", error);
        return await fallbackReverseGeocode(lat, lng);
      } finally {
        setIsGeocoding(false);
      }
    },
    []
  );
  const fallbackReverseGeocode = async (
    lat: number,
    lng: number
  ): Promise<GeocodingResult | null> => {
    try {
      // OpenStreetMap Nominatim reverse geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`
      );

      if (!response.ok) {
        throw new Error(
          `Nominatim reverse geocoding failed: ${response.status}`
        );
      }

      const data = await response.json();

      if (data && data.display_name) {
        return {
          latitude: lat,
          longitude: lng,
          display_name: data.display_name,
          full_address: data.display_name,
          place_name: data.name || data.display_name,
        };
      } else {
        setGeocodingError("Address not found");
        return null;
      }
    } catch (error) {
      console.error("Fallback reverse geocoding error:", error);
      setGeocodingError("Failed to get address");
      return null;
    }
  };

  return {
    geocodeAddress,
    reverseGeocode,
    isGeocoding,
    geocodingError,
  };
};

const removeDuplicatesVenues = (venues: MarkerData[]): MarkerData[] => {
  return venues.filter(
    (venue, index, self) =>
      index ===
      self.findIndex(
        (v) =>
          Math.abs(v.longitude - venue.longitude) < 0.001 &&
          Math.abs(v.latitude - venue.latitude) < 0.001
      )
  );
};
