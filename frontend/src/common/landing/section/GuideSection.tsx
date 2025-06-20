import GuideItem from "../components/GuideItem";
import { MapPin, UsersRound, CalendarCheck } from "lucide-react";

const GuideItemsContent = [
  {
    icon: <MapPin className="text-3xl text-primary" />,
    title: "Find Nearby Game",
    description:
      "Discover sport activities happening in your area using our interactive map.",
  },
  {
    icon: <UsersRound className="text-3xl text-primary" />,
    title: "Join or Host",
    description:
      "Join existing games or create your own and invite others to play.",
  },
  {
    icon: <CalendarCheck className="text-3xl text-primary" />,
    title: "Play & Connect",
    description:
      "Meet new friends, stay active, and enjoy your favorite sports together.",
  },
];

export default function GuideSection() {
  return (
    <section className="py-12">
      <div className="px-12 w-full">
        <div className="flex text-center justify-center">
          <h1 className="text-3xl font-bold">How PlayPals Works</h1>
        </div>
        <div className="flex flex-row justify-center gap-8 my-8">
          {GuideItemsContent.map((item, index) => (
            <GuideItem
              key={index}
              icon={item.icon}
              title={item.title}
              description={item.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
