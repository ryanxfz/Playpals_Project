import GameCard from "@/common/host/GameCard";
import GameForm from "@/common/host/GameForm";
import MapComponent from "@/common/map/MapComponent";
import { Card, CardContent } from "@/components/ui/card";
import { useRef, useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useActivitiesByHost } from "@/hooks/useActivities";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { routes } from "@/constants";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";
import RadiusSelector from "@/common/filter/RadiusSelector";
import { useGetAllSportTypes } from "@/hooks/useSportType";
import type { GameFormRef } from "@/common/host/GameForm";
import { MapPinCheck, MapPinX } from "lucide-react";

interface CustomLocation {
  address: string;
  latitude: number;
  longitude: number;
}

export default function HostGame() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: hostedActivities = [] } = useActivitiesByHost(user?._id);

  const upcomingGames = hostedActivities
    .filter((game) => game.status === "upcoming")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const { data: allSportTypes = [] } = useGetAllSportTypes();

  const gameFormRef = useRef<GameFormRef>(null);

  const handleViewAll = () => {
    navigate(`${routes.profile.path}?tab=hosted`);
  };

  const [radius, setRadius] = useState(2);
  const [selectedSportType, setSelectedSportType] = useState<string>("");
  const [userLocation, setUserLocation] = useState<
    | {
        latitude: number;
        longitude: number;
      }
    | undefined
  >(undefined);

  const [hostedVenueLocations, setHostedVenueLocations] = useState<
    Array<{
      latitude: number;
      longitude: number;
    }>
  >([]);

  const [customHostedLocations, setCustomHostedLocations] = useState<
    Array<{
      latitude: number;
      longitude: number;
      sportType: string;
      address: string;
    }>
  >([]);

  const [enableLocationPicker, setEnableLocationPicker] = useState(false);

  const handleChooseLocation = useCallback(
    (location: CustomLocation) => {
      if (gameFormRef.current) {
        gameFormRef.current.handleLocationFromMap(location);

        // Get the current sport type from the form - with fallback
        let currentSportType = "General";
        try {
          currentSportType =
            gameFormRef.current.getCurrentSportType() || "General";
        } catch (error) {
          console.warn("Error getting sport type:", error);
        }

        // Add to custom hosted locations for immediate visual feedback
        const newCustomLocation = {
          latitude: location.latitude,
          longitude: location.longitude,
          sportType: currentSportType,
          address: location.address,
        };

        setCustomHostedLocations((prev) => {
          // Remove ONLY temporary custom locations (not the persistent ones from hosted games)
          // Keep all locations that are from actual hosted games
          const persistentLocations = prev.filter((customLoc) => {
            // Check if this custom location matches any hosted venue location
            return hostedVenueLocations.some((hostedLoc) => {
              const distance = Math.sqrt(
                Math.pow(hostedLoc.latitude - customLoc.latitude, 2) +
                  Math.pow(hostedLoc.longitude - customLoc.longitude, 2)
              );
              return distance < 0.001;
            });
          });

          // Add the new location (this will be temporary until game is hosted)
          return [...persistentLocations, newCustomLocation];
        });

        setEnableLocationPicker(false);
      }
    },
    [hostedVenueLocations]
  );

  const handleRemoveCustomLocation = useCallback(
    (latitude: number, longitude: number) => {
      // Only remove if this is a temporary location (not from hosted games)
      setCustomHostedLocations((prev) => {
        return prev.filter((customLoc) => {
          const distance = Math.sqrt(
            Math.pow(customLoc.latitude - latitude, 2) +
              Math.pow(customLoc.longitude - longitude, 2)
          );

          // If this location matches the one to remove
          if (distance < 0.001) {
            // Check if it's a persistent location (from hosted games)
            const isPersistent = hostedVenueLocations.some((hostedLoc) => {
              const persistentDistance = Math.sqrt(
                Math.pow(hostedLoc.latitude - latitude, 2) +
                  Math.pow(hostedLoc.longitude - longitude, 2)
              );
              return persistentDistance < 0.001;
            });

            // Only remove if it's NOT persistent (i.e., it's temporary)
            return isPersistent;
          }

          // Keep all other locations
          return true;
        });
      });

      // Clear the form location field if this was the current location
      if (gameFormRef.current) {
        gameFormRef.current.clearCustomLocation();
      }
    },
    [hostedVenueLocations]
  );

  const toggleLocationPicker = useCallback(() => {
    if (enableLocationPicker) {
      // Only clear temporary custom locations when canceling (not persistent ones)
      setCustomHostedLocations((prev) => {
        // Keep only locations that are from actual hosted games (persistent)
        return prev.filter((customLoc) => {
          return hostedVenueLocations.some((hostedLoc) => {
            const distance = Math.sqrt(
              Math.pow(hostedLoc.latitude - customLoc.latitude, 2) +
                Math.pow(hostedLoc.longitude - customLoc.longitude, 2)
            );
            return distance < 0.001;
          });
        });
      });

      // Clear the form location field
      if (gameFormRef.current) {
        gameFormRef.current.clearCustomLocation();
      }
    }
    setEnableLocationPicker(!enableLocationPicker);
  }, [enableLocationPicker, hostedVenueLocations]);

  const handleClearCustomLocation = useCallback(() => {
    // Clear only temporary custom locations (not persistent ones)
    setCustomHostedLocations((prev) => {
      return prev.filter((customLoc) => {
        return hostedVenueLocations.some((hostedLoc) => {
          const distance = Math.sqrt(
            Math.pow(hostedLoc.latitude - customLoc.latitude, 2) +
              Math.pow(hostedLoc.longitude - customLoc.longitude, 2)
          );
          return distance < 0.001;
        });
      });
    });

    // Turn off location picker
    setEnableLocationPicker(false);
  }, [hostedVenueLocations]);

  const handleSportChange = useCallback((sportName: string) => {
    setSelectedSportType(sportName);
  }, []);

  useEffect(() => {
    if (hostedActivities.length > 0 && allSportTypes.length > 0) {
      const venueLocations: Array<{ latitude: number; longitude: number }> = [];
      const customLocations: Array<{
        latitude: number;
        longitude: number;
        sportType: string;
        address: string;
      }> = [];

      hostedActivities.forEach((activity) => {
        // Extract venue location from hosted activities
        const venue = activity.venue;
        if (
          venue &&
          typeof venue === "object" &&
          "location" in venue &&
          typeof venue.location === "object" &&
          venue.location !== null &&
          "latitude" in venue.location &&
          "longitude" in venue.location
        ) {
          const location = venue.location as {
            latitude: number;
            longitude: number;
          };
          const venueData = venue as {
            name?: string;
            address?: string;
            _id?: string;
          };

          // Enhanced detection logic for custom locations
          const isCustomLocation =
            !venueData._id || // No database ID means custom location
            venueData.name === "Custom Location" ||
            venueData.address === "Custom Location" ||
            (venueData.address && venueData.address.includes("Custom")) ||
            // Check if venue name equals venue address (indicating a custom location)
            (venueData.name &&
              venueData.address &&
              venueData.name === venueData.address) ||
            // Check if the venue name looks like an address (contains common address patterns)
            (venueData.name &&
              (venueData.name.includes(",") ||
                venueData.name.includes("Street") ||
                venueData.name.includes("Str.") ||
                venueData.name.includes("Road") ||
                venueData.name.includes("Ave") ||
                venueData.name.includes("Boulevard") ||
                venueData.name.includes("Germany") ||
                venueData.name.includes("Deutschland")));

          if (isCustomLocation) {
            // Enhanced sport type detection
            let sportType = "General";

            if (activity.sportType) {
              // Case 1: sportType is already a populated object with sportName
              if (
                typeof activity.sportType === "object" &&
                activity.sportType !== null &&
                "sportName" in activity.sportType &&
                typeof (activity.sportType as { sportName?: string })
                  .sportName === "string"
              ) {
                sportType = (activity.sportType as { sportName: string })
                  .sportName;
              }
              // Case 2: sportType is just an ID string - look it up in allSportTypes
              else if (typeof activity.sportType === "string") {
                const foundSportType = allSportTypes.find(
                  (sport) => sport._id === activity.sportType
                );
                if (foundSportType) {
                  sportType = foundSportType.sportName;
                }
              }
            }

            customLocations.push({
              latitude: location.latitude,
              longitude: location.longitude,
              sportType: sportType,
              address: venueData.address || venueData.name || "Custom Location",
            });
          } else {
            venueLocations.push({
              latitude: location.latitude,
              longitude: location.longitude,
            });
          }
        }
      });

      // Only update state if arrays actually changed
      setHostedVenueLocations((prev) => {
        if (JSON.stringify(prev) !== JSON.stringify(venueLocations)) {
          return venueLocations;
        }
        return prev;
      });

      setCustomHostedLocations((prev) => {
        if (JSON.stringify(prev) !== JSON.stringify(customLocations)) {
          return customLocations;
        }
        return prev;
      });
    } else if (hostedActivities.length === 0) {
      // If no hosted activities, clear the arrays only if they're not already empty
      setHostedVenueLocations((prev) => (prev.length > 0 ? [] : prev));
      setCustomHostedLocations((prev) => (prev.length > 0 ? [] : prev));
    }
  }, [hostedActivities, allSportTypes]);

  useEffect(() => {
    // Get user's location
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.warn("Unable to retrieve location:", error);
      }
    );
  }, []);

  return (
    <ProtectedPageWrapper>
      <div className="flex flex-col">
        <div className="mb-4">
          <h1 className="text-2xl font-bold mb-2">Host Game</h1>
          <p className="text-sm text-gray-600 mb-4">
            Organize your own sports activity and invite players to join. Fill
            in the details below to create a new game.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <GameForm
              ref={gameFormRef}
              onClearCustomLocation={handleClearCustomLocation}
              onSportChange={handleSportChange}
            />
          </div>
          <div className="lg:col-span-2 flex flex-col">
            <div className="flex mb-4 items-center gap-2">
              <RadiusSelector value={radius} onValueChange={setRadius} />
              <Button
                variant={enableLocationPicker ? "default" : "outline"}
                size={"default"}
                onClick={toggleLocationPicker}
                className="flex items-center gap-2"
              >
                {enableLocationPicker ? (
                  <MapPinX className="w-4 h-4" />
                ) : (
                  <MapPinCheck className="w-4 h-4" />
                )}
              </Button>
            </div>

            {/* Map Container with calculated height */}
            <div className="flex-1 min-h-0">
              <Card className="h-full p-0">
                <CardContent className="p-0 h-full">
                  <MapComponent
                    height="100%"
                    showSportVenues={true}
                    onChooseLocation={handleChooseLocation}
                    onRemoveCustomLocation={handleRemoveCustomLocation}
                    radius={radius}
                    userLocation={userLocation}
                    hostedVenueLocations={hostedVenueLocations}
                    enableLocationPicker={enableLocationPicker}
                    customHostedLocations={customHostedLocations}
                    selectedSportType={selectedSportType}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
        <div className="my-12">
          <div className="flex justify-between">
            <h2 className="text-2xl font-bold tracking-tight mb-6">
              Your Hosted Games
            </h2>
            <Button
              size="sm"
              variant="outline"
              onClick={handleViewAll}
              className="text-xs h-7 px-2 py-0"
            >
              View All
            </Button>
          </div>
          {upcomingGames && upcomingGames.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingGames.slice(0, 3).map((game) => (
                <GameCard key={game._id} game={game} />
              ))}
            </div>
          ) : (
            <div className="text-center p-8">
              <h3 className="text-lg font-medium text-gray-500">
                You have no upcoming hosted games
              </h3>
              <p className="text-sm text-gray-400 mt-2">
                Create a new game above to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </ProtectedPageWrapper>
  );
}
