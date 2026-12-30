import { Pause, Play } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

const motionQuery = "(prefers-reduced-motion: reduce)";
const arrowClass = "static size-11 translate-y-0 border-border bg-card text-primary";

interface RotatingCarouselProps {
  label: string;
  itemLabel: string;
  slides: readonly { id: string; content: ReactNode }[];
  className?: string;
}

export function RotatingCarousel({ label, itemLabel, slides, className }: RotatingCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const hasControls = slides.length > 1;
  const rotating = hasControls && !paused && !hovered && !focused && !dragging && !reducedMotion;

  useEffect(() => {
    const preference = window.matchMedia(motionQuery);
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!api) return;

    const updateSelection = () => setSelected(api.selectedScrollSnap());
    const startDrag = () => setDragging(true);
    const finishDrag = () => setDragging(false);

    updateSelection();
    api.on("select", updateSelection).on("reInit", updateSelection);
    api.on("pointerDown", startDrag).on("pointerUp", finishDrag);
    return () => {
      api.off("select", updateSelection).off("reInit", updateSelection);
      api.off("pointerDown", startDrag).off("pointerUp", finishDrag);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !rotating) return;

    const timer = window.setTimeout(() => api.scrollTo((selected + 1) % slides.length), 5000);
    return () => window.clearTimeout(timer);
  }, [api, rotating, selected, slides.length]);

  return (
    <Carousel
      aria-label={label}
      aria-roledescription="carrossel"
      setApi={setApi}
      opts={{
        loop: true,
        duration: 20,
        breakpoints: { [motionQuery]: { duration: 0 } },
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className={className}
    >
      <CarouselContent className="ml-0 [touch-action:pan-y_pinch-zoom]">
        {slides.map(({ id, content }, index) => (
          <CarouselItem
            key={id}
            aria-roledescription={itemLabel}
            aria-label={`${index + 1} de ${slides.length}`}
            aria-hidden={index !== selected}
            className="pl-0"
          >
            {content}
          </CarouselItem>
        ))}
      </CarouselContent>
      {hasControls && (
        <div className="mt-2 flex items-center justify-between gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!api || reducedMotion}
            aria-label={
              reducedMotion
                ? "Rotação automática desativada pela preferência de movimento reduzido"
                : paused
                  ? "Retomar rotação automática"
                  : "Pausar rotação automática"
            }
            onClick={() => setPaused((value) => !value)}
            className="size-11 shrink-0 rounded-full border-border bg-card text-primary"
          >
            {paused || reducedMotion ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </Button>
          <div
            role="group"
            aria-label={`Escolher ${itemLabel}`}
            className="flex min-w-0 flex-wrap justify-center"
          >
            {slides.map(({ id }, index) => (
              <button
                key={id}
                type="button"
                aria-label={`Mostrar ${itemLabel} ${index + 1} de ${slides.length}`}
                aria-current={index === selected ? "true" : undefined}
                onClick={() => api?.scrollTo(index)}
                className="grid h-11 w-6 place-items-center rounded-full hover:bg-muted sm:w-8"
              >
                <span
                  aria-hidden="true"
                  className={`h-2 rounded-full ${index === selected ? "w-4 bg-primary" : "w-2 bg-input"}`}
                />
              </button>
            ))}
          </div>
          <div className="flex shrink-0 gap-1">
            <CarouselPrevious aria-label={`${itemLabel} anterior`} className={arrowClass} />
            <CarouselNext aria-label={`Próxima ${itemLabel}`} className={arrowClass} />
          </div>
          <p className="sr-only" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
            {`${itemLabel} ${selected + 1} de ${slides.length}`}
          </p>
        </div>
      )}
    </Carousel>
  );
}
