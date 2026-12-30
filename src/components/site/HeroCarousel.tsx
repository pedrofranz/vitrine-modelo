import { ProductPhoto } from "@/components/site/ProductPhoto";
import { RotatingCarousel } from "@/components/site/RotatingCarousel";

type Slide = { src: string; alt: string };

export function HeroCarousel({ slides }: { slides: readonly Slide[] }) {
  return (
    <RotatingCarousel
      label="Galeria de flores"
      itemLabel="foto"
      className="min-w-0 rounded-[20px] border border-border bg-card p-2 shadow-photo sm:p-3"
      slides={slides.map(({ src, alt }, index) => ({
        id: src,
        content: (
          <div className="relative isolate overflow-hidden rounded-[14px] bg-muted">
            <div
              aria-hidden="true"
              className="absolute inset-0 scale-110 bg-cover bg-center opacity-35 blur-2xl"
              style={{ backgroundImage: `url("${src}")` }}
            />
            <ProductPhoto
              src={src}
              alt={alt}
              fit="contain"
              priority={index === 0}
              className="aspect-[6/5] max-h-[400px] bg-transparent sm:aspect-[3/2]"
            />
          </div>
        ),
      }))}
    />
  );
}
