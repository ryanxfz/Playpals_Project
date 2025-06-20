import MapComponent from "@/common/map/MapComponent";
import { headerHeight } from "@/constants";

export default function MapSection() {
  return (
    <section className={`h-[calc(100vh-${headerHeight})] bg-section`}>
      <div className="px-12 py-4 w-full">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col items-center">
            <h1 className="text-3xl font-bold">Discover Games Near You</h1>
          </div>
          <div className="h-[80vh]">
            <MapComponent />
          </div>
        </div>
      </div>
    </section>
  );
}
