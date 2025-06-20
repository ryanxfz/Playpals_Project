import { forwardRef, useImperativeHandle } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGameForm } from "@/hooks/useGameForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  TitleField,
  DescriptionField,
  SportField,
  MaxPlayersField,
  DateField,
  TimeField,
  LocationField,
} from "@/common/host/GameFormFields";

export interface GameFormRef {
  handleLocationFromMap: (location: {
    address: string;
    latitude: number;
    longitude: number;
  }) => void;
}

const GameForm = forwardRef<GameFormRef>((_props, ref) => {
  const {
    form,
    sportTypes,
    sportTypesLoading,
    createGameMutation,
    isGeocoding,
    isFormValid,
    handleLocationFromMap,
    handleLocationChange,
    onSubmit,
  } = useGameForm();

  useImperativeHandle(ref, () => ({
    handleLocationFromMap,
  }));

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
            <TitleField control={form.control} />

            <DescriptionField control={form.control} />

            <div className="grid grid-cols-2 gap-4">
              <SportField
                control={form.control}
                sportTypes={sportTypes}
                sportTypesLoading={sportTypesLoading}
              />
              <MaxPlayersField control={form.control} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DateField control={form.control} />
              <TimeField control={form.control} />
            </div>

            <LocationField
              control={form.control}
              isGeocoding={isGeocoding}
              onLocationChange={handleLocationChange}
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
});

GameForm.displayName = "GameForm";
export default GameForm;
