import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetAllSportTypes } from "@/hooks/useSportType";

interface SportTypeSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

export const SportTypeSelector = ({
  value,
  onValueChange,
  className,
}: SportTypeSelectorProps) => {
  const { data: sportTypes = [] } = useGetAllSportTypes();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Select 
        value={value} 
        onValueChange={onValueChange}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filter by sport" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Sports</SelectItem>
          {sportTypes.map((sportType) => {
            // Make sure we never have empty values
            const itemValue = sportType._id || `sport-${sportType.sportName}`;
            return (
              <SelectItem key={sportType._id} value={itemValue}>
                {sportType.sportName}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
};