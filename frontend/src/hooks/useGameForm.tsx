import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/useUser";
import { useSportTypes, useCreateGame } from "@/hooks/useActivities";
import { useGeocoding } from "@/hooks/useGeocoding";

const gameSchema = z.object({
  title: z
    .string()
    .min(3, "Game Title must be at least 3 characters long")
    .max(50, "Game Title must be at most 50 characters long"),
  sport: z.string().min(1, "Please select a sport"),
  description: z.string().optional(),
  date: z.date({
    required_error: "Please select a date",
  }),
  time: z.string().min(1, "Please select a time"),
  location: z.string().min(3, "Location must be at least 3 characters"),
  maxPlayers: z
    .number()
    .min(2, "Minimum 2 players")
    .max(50, "Maximum 50 players"),
});

export type GameFormData = z.infer<typeof gameSchema>;

export const useGameForm = () => {
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
    display_name: string;
    full_address?: string;
    venueName?: string;
  } | null>(null);

  const [locationSearchTimeout, setLocationSearchTimeout] =
    useState<NodeJS.Timeout | null>(null);

  const token = localStorage.getItem("token");
  const { data: currentUser } = useCurrentUser(token || undefined);
  const {
    data: sportTypes = [],
    isLoading: sportTypesLoading,
    error: SportTypesError,
  } = useSportTypes();
  const createGameMutation = useCreateGame();
  const { geocodeAddress, isGeocoding, geocodingError } = useGeocoding();

  const form = useForm<GameFormData>({
    resolver: zodResolver(gameSchema),
    defaultValues: {
      title: "",
      description: "",
      sport: "",
      time: "",
      location: "",
      maxPlayers: 2,
    },
  });

  const watchedValues = form.watch();
  const { title, sport, date, time, location, maxPlayers } = watchedValues;

  const isFormValid =
    title?.length >= 3 &&
    sport?.length > 0 &&
    date &&
    time?.length > 0 &&
    location?.length >= 3 &&
    maxPlayers >= 2 &&
    !form.formState.isSubmitting &&
    !isGeocoding;

  const handleLocationFromMap = (locationData: {
    address: string;
    latitude: number;
    longitude: number;
    venueName?: string;
    sportType?: string;
  }) => {
    // Use venue name if provided (for OSM venues), otherwise use address
    const displayName = locationData.venueName || locationData.address;
    form.setValue("location", displayName);
    setSelectedLocation({
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      display_name: displayName,
      full_address: locationData.address,
      venueName: locationData.venueName, // Store venue name separately
    });

    // Auto-select sport type if provided from venue
    if (locationData.sportType && sportTypes.length > 0) {
      const matchingSportType = sportTypes.find(
        (sport) => sport.sportName.toLowerCase() === locationData.sportType?.toLowerCase()
      );
      if (matchingSportType && matchingSportType._id) {
        form.setValue("sport", matchingSportType._id);
        toast.success(`Location and sport (${locationData.sportType}) set from map!`);
      } else {
        toast.success("Location set from map!");
      }
    } else {
      toast.success("Location set from map!");
    }
  };

  const handleLocationChange = async (address: string) => {
    if (locationSearchTimeout) {
      clearTimeout(locationSearchTimeout);
    }

    if (address.length < 5) {
      setSelectedLocation(null);
      return;
    }

    const timeout = setTimeout(async () => {
      const result = await geocodeAddress(address);
      if (result) {
        setSelectedLocation({
          latitude: result.latitude,
          longitude: result.longitude,
          display_name: result.display_name,
          full_address: result.full_address,
        });
      } else {
        setSelectedLocation(null);
      }
    }, 1000);

    setLocationSearchTimeout(timeout);
  };

  const onSubmit = async (data: GameFormData) => {
    if (!currentUser?._id || !currentUser?.name || !currentUser?.email) {
      toast.error("You must be logged in to host a game.");
      return;
    }

    let coordinates = selectedLocation;
    if (!coordinates && data.location) {
      try {
        const result = await geocodeAddress(data.location);
        if (result) {
          coordinates = {
            latitude: result.latitude,
            longitude: result.longitude,
            display_name: result.display_name,
            full_address: result.full_address,
          };
        }
        toast.success("Location found!");
      } catch (error) {
        toast.error("Failed to geocode location: " + error);
      }
    }

    const dateTime = new Date(data.date);
    const [hours, minutes] = data.time.split(":");
    dateTime.setHours(parseInt(hours), parseInt(minutes));

    const gameData = {
      venue: {
        name: coordinates?.venueName || data.location, // Use venue name if available, otherwise location input
        address: coordinates?.full_address || coordinates?.display_name || data.location, // Use geocoded address
        location: {
          latitude: coordinates?.latitude || 0,
          longitude: coordinates?.longitude || 0,
        },
      },
      activity: {
        title: data.title,
        description: data.description || "",
        date: dateTime,
        sportType: data.sport,
        maxPlayers: data.maxPlayers,
        hostId: currentUser._id,
        status: "upcoming" as const,
      },
      userId: currentUser._id,
    };

    createGameMutation.mutate(gameData, {
      onSuccess: () => {
        toast.success("Game hosted successfully!");
        form.reset();
        setSelectedLocation(null);
      },
      onError: (error) => {
        console.error("Error hosting game:", error);
        toast.error("Failed to host game. Please try again.");
      },
    });
  };

  useEffect(() => {
    return () => {
      if (locationSearchTimeout) {
        clearTimeout(locationSearchTimeout);
      }
    };
  }, [locationSearchTimeout]);

  useEffect(() => {
    if (geocodingError) {
      toast.error(`Location error: ${geocodingError}`);
    }
  }, [geocodingError]);

  useEffect(() => {
    if (SportTypesError) {
      toast.error("Failed to load sport types");
    }
  }, [SportTypesError]);

  return {
    form,
    selectedLocation,
    sportTypes,
    sportTypesLoading,
    createGameMutation,
    isGeocoding,
    isFormValid,
    handleLocationFromMap,
    handleLocationChange,
    onSubmit,
  };
};
