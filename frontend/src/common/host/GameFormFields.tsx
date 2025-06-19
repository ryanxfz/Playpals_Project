import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { type Control } from "react-hook-form";
import { type GameFormData } from "@/hooks/useGameForm";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from "@/components/ui/select";

interface SportType {
  _id?: string;
  sportName: string;
}

export const TitleField = ({ control }: { control: Control<GameFormData> }) => (
  <FormField
    control={control}
    name="title"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Game Title</FormLabel>
        <FormControl>
          <Input placeholder="Enter game title" {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const DescriptionField = ({
  control,
}: {
  control: Control<GameFormData>;
}) => (
  <FormField
    control={control}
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
);

export const SportField = ({
  control,
  sportTypes,
  sportTypesLoading,
}: {
  control: Control<GameFormData>;
  sportTypes: SportType[];
  sportTypesLoading: boolean;
}) => (
  <FormField
    control={control}
    name="sport"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Sport</FormLabel>
        <Select onValueChange={field.onChange} value={field.value}>
          <FormControl>
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={
                  sportTypesLoading ? "Loading sports..." : "Select a sport"
                }
              />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {sportTypes.map((sport, index) => (
              <SelectItem key={sport._id} value={sport._id || `sport-${index}`}>
                {sport.sportName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const MaxPlayersField = ({
  control,
}: {
  control: Control<GameFormData>;
}) => (
  <FormField
    control={control}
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
            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const DateField = ({ control }: { control: Control<GameFormData> }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <FormField
      control={control}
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
                    "w-full pl-3 text-left text-black hover:text-black font-normal border-input",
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
  );
};

export const TimeField = ({ control }: { control: Control<GameFormData> }) => (
  <FormField
    control={control}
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
);

export const LocationField = ({
  control,
  isGeocoding,
  onLocationChange,
}: {
  control: Control<GameFormData>;
  isGeocoding: boolean;
  onLocationChange: (address: string) => void;
}) => (
  <FormField
    control={control}
    name="location"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Location</FormLabel>
        <FormControl>
          <Input
            placeholder="Enter address or click on map marker"
            {...field}
            onChange={(e) => {
              field.onChange(e);
              onLocationChange(e.target.value);
            }}
            disabled={isGeocoding}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);
