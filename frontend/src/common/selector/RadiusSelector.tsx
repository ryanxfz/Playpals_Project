import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RadiusSelectorProps {
  value: number;
  onValueChange: (value: number) => void;
  className?: string;
  size?: "sm" | "default";
  options?: number[];
}

export default function RadiusSelector({
  value,
  onValueChange,
  className,
  size = "default",
  options = [2, 3, 5, 10, 20, 50],
}: RadiusSelectorProps) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <Select
        value={value.toString()}
        onValueChange={(val) => onValueChange(Number(val))}
      >
        <SelectTrigger size={size} className="w-fit min-w-[80px">
          <SelectValue placeholder="Select radius (Km)" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option.toString()}>
              {option} km
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
