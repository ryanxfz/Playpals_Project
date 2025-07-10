import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useUpdateActivity } from "@/hooks/useActivities";
import type { IActivity } from "@/services/activity.service";
import { Loader2, Calendar as CalendarIcon, Clock } from "lucide-react";
import { useGetJoinedUsers } from "@/hooks/useUserActivity";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useForm, FormProvider } from "react-hook-form";

interface EditGameModalProps {
  activity: IActivity;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: (updatedActivity: IActivity) => void;
}

interface EditFormData {
  title: string;
  description: string;
  date: Date;
  time: string;
  maxPlayers: number;
}

export default function EditGameModal({
  activity,
  isOpen,
  onClose,
  onUpdate,
}: EditGameModalProps) {
  const { data: joinedUsers = [] } = useGetJoinedUsers(activity?._id);
  const currentPlayerCount = joinedUsers.length || 0;
  const updateActivity = useUpdateActivity();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Initialize form
  const form = useForm<EditFormData>({
    defaultValues: {
      title: "",
      description: "",
      date: new Date(),
      time: "",
      maxPlayers: 2,
    },
  });
  
  // Update form when activity changes or modal opens
  useEffect(() => {
    if (activity && isOpen) {
      const activityDate = new Date(activity.date);
      
      form.reset({
        title: activity.title || "",
        description: activity.description || "",
        date: activityDate,
        time: formatTimeForInput(activityDate),
        maxPlayers: activity.maxPlayers || 2,
      });
    }
  }, [activity, isOpen, form]);
  
  const formatTimeForInput = (date: Date) => {
    return date.toTimeString().slice(0, 5);
  };
  
  const handleSubmit = form.handleSubmit(async (data) => {
    if (!activity._id) return;
    
    if (data.maxPlayers < currentPlayerCount) {
      toast.error(`Maximum players cannot be less than current players (${currentPlayerCount})`);
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Create date object from date and time inputs
      const dateTime = new Date(data.date);
      const [hours, minutes] = data.time.split(":");
      dateTime.setHours(parseInt(hours), parseInt(minutes));
      
      const updatedActivity = {
        ...activity,
        title: data.title,
        description: data.description,
        date: dateTime,
        maxPlayers: data.maxPlayers
      };
      
      await updateActivity.mutateAsync({
        id: activity._id,
        activity: updatedActivity
      });
      
      toast.success("Game details updated successfully");
      
      // Call the onUpdate callback if provided
      if (onUpdate) {
        onUpdate(updatedActivity);
      }
      
      onClose();
    } catch (error) {
      console.error("Error updating game:", error);
      toast.error("Failed to update game details");
    } finally {
      setIsSubmitting(false);
    }
  });
  
  // For date field validation
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Game Details</DialogTitle>
          <DialogDescription>
            Update the details for your game. Changes will be visible to all players.
          </DialogDescription>
        </DialogHeader>
        
        <FormProvider {...form}>
          <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            {/* Title field */}
            <div className="grid gap-2">
              <Label htmlFor="edit-title">Game Title</Label>
              <Input
                id="edit-title"
                {...form.register("title", { required: "Title is required" })}
                autoFocus
              />
              {form.formState.errors.title && (
                <p className="text-sm font-medium text-destructive">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>
            
            {/* Description field */}
            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                {...form.register("description")}
                rows={3}
                className="resize-none"
                placeholder="Add a description for your game (optional)"
              />
            </div>
            
            {/* Date and time fields */}
            <div className="grid grid-cols-2 gap-4">
              {/* Date field with calendar */}
              <div className="grid gap-2">
                <Label>Date</Label>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        className={cn(
                        "w-full pl-3 text-left text-black hover:text-black font-normal border-input",
                        !form.watch("date") && "text-muted-foreground"
                        )}
                        type="button"
                    >
                        {form.watch("date") ? (
                        format(form.watch("date"), "PPP")
                        ) : (
                        <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        mode="single"
                        selected={form.watch("date")}
                        onSelect={(date) => {
                        if (date) {
                            form.setValue("date", date);
                        }
                        }}
                        disabled={(date) => date < today}
                        initialFocus
                    />
                    </PopoverContent>
                </Popover>
                {form.formState.errors.date && (
                    <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.date.message}
                    </p>
                )}
                </div>
              
              {/* Time field with clock icon */}
              <div className="grid gap-2">
                <Label>Time</Label>
                <div className="relative">
                  <Input
                    type="time"
                    {...form.register("time", { required: "Time is required" })}
                    className="pr-10 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                  />
                  <Clock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
                {form.formState.errors.time && (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.time.message}
                  </p>
                )}
              </div>
            </div>
            
            {/* Max players field */}
            <div className="grid gap-2">
              <Label htmlFor="edit-max-players">Maximum Players</Label>
              <Input
                id="edit-max-players"
                type="number"
                min={currentPlayerCount || 1}
                {...form.register("maxPlayers", { 
                  valueAsNumber: true,
                  min: {
                    value: currentPlayerCount || 1,
                    message: `Must be at least ${currentPlayerCount || 1} (current player count)`
                  }
                })}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Must be at least {currentPlayerCount || 1} (current player count)
              </p>
              {form.formState.errors.maxPlayers && (
                <p className="text-sm font-medium text-destructive">
                  {form.formState.errors.maxPlayers.message}
                </p>
              )}
            </div>
            
            {/* Action buttons */}
            <DialogFooter className="mt-4">
              <Button 
                type="button"
                variant="outline" 
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}