import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { routes } from "@/constants";

interface HeroSectionProps {
  title: string;
  highlightedText: string;
  description: string;
  primaryButtonText: string;
  secondaryButtonText: string;
  imageSrc: string;
  imageAlt: string;
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
}

export default function HeroSection({
  title,
  highlightedText,
  description,
  primaryButtonText,
  secondaryButtonText,
  imageSrc,
  imageAlt,
  onPrimaryClick,
  onSecondaryClick,
}: HeroSectionProps) {
  const navigate = useNavigate();

  const handlePrimaryClick = () => {
    if (onPrimaryClick) {
      onPrimaryClick();
    } else {
      navigate(routes.findGame.path);
    }
  };

  const handleSecondaryClick = () => {
    if (onSecondaryClick) {
      onSecondaryClick();
    } else {
      navigate(routes.hostGame.path);
    }
  };

  return (
    <section className="h-screen bg-section flex items-center">
      <div className="px-12 py-20 w-full">
        <div className="flex flex-row justify-between items-center">
          <div className="flex flex-col gap-8">
            <h1 className="text-5xl font-bold">
              {title} <span className="text-primary">{highlightedText}</span>
            </h1>
            <div className="w-3/4">
              <p className="text-gray-700">{description}</p>
            </div>
            <div className="flex gap-4">
              <Button
                variant="default"
                size="lg"
                className="cursor-pointer"
                onClick={handlePrimaryClick}
              >
                {primaryButtonText}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="cursor-pointer"
                onClick={handleSecondaryClick}
              >
                {secondaryButtonText}
              </Button>
            </div>
          </div>
          <div>
            <img src={imageSrc} alt={imageAlt} className="w-full h-auto" />
          </div>
        </div>
      </div>
    </section>
  );
}
