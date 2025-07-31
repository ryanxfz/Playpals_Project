import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";

export type DateFilterValue =
  | "all"
  | "today"
  | "tomorrow"
  | "thisWeek"
  | "custom";

interface DateFilterProps {
  value: DateFilterValue;
  customDateRange?: DateRange;
  onValueChange: (value: DateFilterValue) => void;
  onCustomChange: (date: DateRange | undefined) => void;
  onClear?: () => void;
}

export default function DateFilter({
  value,
  customDateRange,
  onValueChange,
  onCustomChange,
  onClear,
}: DateFilterProps) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      // Default clear behavior
      onValueChange("all");
      onCustomChange(undefined);
    }
  };
  const handleDateFilterChange = (filter: DateFilterValue) => {
    onValueChange(filter);
    if (filter !== "custom") {
      onCustomChange(undefined);
    }
  };

  const handleCustomDateSelect = (dateRange: DateRange | undefined) => {
    onCustomChange(dateRange);
    if (dateRange?.from) {
      onValueChange("custom");
    }
  };

  const formatDateRange = () => {
    if (!customDateRange?.from) return "Select date range";

    if (customDateRange.to) {
      return `${format(customDateRange.from, "MM/dd/yyyy")} - ${format(
        customDateRange.to,
        "MM/dd/yyyy"
      )}`;
    }
    return format(customDateRange.from, "MM/dd/yyyy");
  };

  return (
    <div className="flex items-center gap-4">
      <span className="text-sm font-medium">Filter by Date:</span>
      <Button
        variant={value === "today" ? "default" : "outline"}
        size={"sm"}
        onClick={() => handleDateFilterChange("today")}
      >
        Today
      </Button>
      <Button
        variant={value === "tomorrow" ? "default" : "outline"}
        size={"sm"}
        onClick={() => handleDateFilterChange("tomorrow")}
      >
        Tomorrow
      </Button>
      <Button
        variant={value === "thisWeek" ? "default" : "outline"}
        size={"sm"}
        onClick={() => handleDateFilterChange("thisWeek")}
      >
        This Week
      </Button>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={value === "custom" ? "default" : "outline"}
            size={"sm"}
            className="min-w-[200px]"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            <span className="truncate">{formatDateRange()}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            selected={customDateRange}
            onSelect={handleCustomDateSelect}
            disabled={(date) => date < new Date()}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
      {value !== "all" && (
        <Button variant={"ghost"} size={"sm"} onClick={handleClear}>
          <X className="h-4 w-4 mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
}
