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
  disabled?: boolean;
  loading?: boolean;
}

export default function RadiusSelector({
  value,
  onValueChange,
  className,
  size = "default",
  options = [2, 5, 10],
  disabled = false,
  loading = false,
}: RadiusSelectorProps) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <Select
        value={value.toString()}
        onValueChange={(val) => !disabled && !loading ? onValueChange(Number(val)) : undefined}
        disabled={disabled || loading}
      >
        <SelectTrigger 
          size={size} 
          className={`w-fit min-w-[80px] ${(disabled || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <SelectValue placeholder={loading ? "Loading..." : "Select radius (Km)"} />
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
