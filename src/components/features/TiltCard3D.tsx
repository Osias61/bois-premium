import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  isSelected?: boolean;
  onSelect?: () => void;
}

/**
 * Conteneur de carte interactif avec perspective 3D sur pointeur fin (desktop)
 * et désactivation des calculs souris sur écran tactile pour garder 60 FPS sur mobile.
 */
export function TiltCard3D({
  children,
  className,
  isSelected = false,
  onSelect,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const [supportsHoverTilt, setSupportsHoverTilt] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setSupportsHoverTilt(mq.matches);
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!supportsHoverTilt) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * 9;
    const rotateX = (0.5 - y) * 9;

    setTilt({
      rotateX,
      rotateY,
      glowX: Math.round(x * 100),
      glowY: Math.round(y * 100),
    });
  };

  const handleMouseLeave = () => {
    if (!supportsHoverTilt) return;
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  const elevated = isHovered || isSelected;

  return (
    <div className="perspective-1000 h-full">
      <div
        ref={cardRef}
        onMouseEnter={() => supportsHoverTilt && setIsHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onSelect}
        style={{
          transform: elevated
            ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateY(-8px) scale(1.012)`
            : "rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)",
          transformStyle: supportsHoverTilt ? "preserve-3d" : "flat",
        }}
        className={cn(
          "relative h-full rounded-2xl transition-[transform,box-shadow,border-color] duration-200 ease-out",
          elevated &&
            "shadow-[0_22px_42px_-14px_rgba(90,59,40,0.35),0_0_24px_rgba(217,119,6,0.2)]",
          isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
          className,
        )}
      >
        {supportsHoverTilt && (
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(217, 119, 6, 0.14), transparent 58%)`,
            }}
            className={cn(
              "pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-200",
              elevated ? "opacity-100" : "opacity-0",
            )}
          />
        )}
        {children}
      </div>
    </div>
  );
}
