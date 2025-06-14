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
  fetchVenues: (bounds: Bounds) => Promise<void>;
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

  const fetchVenues = useCallback(async (bounds: Bounds) => {
    const now = Date.now();
    if (now - lastRequestTime.current < 3000) {
      return;
    }
    lastRequestTime.current = now;

    const cacheKey = `${Math.round(bounds.north * 100)}-${Math.round(
      bounds.south * 100
    )}-${Math.round(bounds.east * 100)}-${Math.round(bounds.west * 100)}`;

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
        abortControllerRef.current.signal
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
  signal?: AbortSignal
): Promise<MarkerData[]> => {
  const overpassQuery = `
    [out:json][timeout:20];
    (
      node["leisure"~"^(sports_centre|stadium|swimming_pool|fitness_centre|pitch)$"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      node["sport"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      way["leisure"~"^(sports_centre|stadium|swimming_pool|fitness_centre|pitch)$"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
      way["sport"](${bounds.south},${bounds.west},${bounds.north},${bounds.east});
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
      football: "Soccer",
      soccer: "Soccer",
      tennis: "Tennis",
      basketball: "Basketball",
      swimming: "Swimming",
      golf: "Golf",
      athletics: "Running",
      volleyball: "Volleyball",
      badminton: "Badminton",
      baseball: "Baseball",
      american_football: "Football",
      rugby: "Rugby",
    };
    return sportMap[tags.sport.toLowerCase()] || "General";
  }

  if (tags.leisure) {
    const leisureMap: Record<string, string> = {
      sports_centre: "General",
      stadium: "Soccer",
      pitch: "Soccer",
      golf_course: "Golf",
      swimming_pool: "Swimming",
      fitness_centre: "General",
    };
    return leisureMap[tags.leisure] || "General";
  }

  return "General";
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
