interface GuideItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export default function GuideItem({
  icon,
  title,
  description,
}: GuideItemProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-16 h-16 bg-icon-background rounded-full flex items-center justify-center mb-4">
        <div className="text-3xl text-primary">{icon}</div>
      </div>
      <h2 className="text-xl font-semibold mb-2">{title}</h2>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
