import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { useCurrentUser } from "@/hooks/useCurrentUser";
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

type GameFormData = z.infer<typeof gameSchema>;

export default function GameForm() {
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
    display_name: string;
    full_address?: string;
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

  const onSubmit = async (data: GameFormData) => {
    if (!currentUser?._id) {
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
        name: data.location,
        address: data.location,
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
      },
      onError: (error) => {
        console.error("Error hosting game:", error);
        toast.error("Failed to host game. Please try again.");
      },
    });
  };

  if (SportTypesError) {
    toast.error("Failed to load sport types");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Host a Game</CardTitle>
        <CardDescription>
          Fill in the details to organize your sport activity
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Game Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter game title" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell others about your game..."
                      className="resize-none"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="sport"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sport</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={
                              sportTypesLoading
                                ? "Loading sports..."
                                : "Select a sport"
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sportTypes.map((sport) => (
                          <SelectItem key={sport._id} value={sport._id!}>
                            {sport.sportName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="maxPlayers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Players</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="2"
                        max="50"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal border-input",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < today}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="time"
                          {...field}
                          className="pr-10 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                        />
                        <Clock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter address (e.g., Hauptstraße 123, Berlin)"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        handleLocationChange(e.target.value);
                      }}
                      disabled={isGeocoding}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!isFormValid || createGameMutation.isPending}
                className={cn(
                  "min-w-[120px]",
                  !isFormValid && "cursor-not-allowed opacity-50"
                )}
              >
                {createGameMutation.isPending ? (
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Creating...</span>
                  </div>
                ) : (
                  "Host Game"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
