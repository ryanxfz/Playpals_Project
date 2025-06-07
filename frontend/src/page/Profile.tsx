import { useQuery } from "@tanstack/react-query";
import ProfileCard from "@/common/profile/ProfileCard";

export default function Profile() {
  // const { data, isLoading, error, refetch } = useQuery({

  // })

return (
  <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
    <ProfileCard />
  </div>
  );
}
