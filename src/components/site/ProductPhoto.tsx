import { useState } from "react";

import { cn } from "@/lib/utils";

interface ProductPhotoProps {
  src: string;
  alt: string;
  /** cover preenche o quadro 3:4; contain mantém a composição inteira. */
  fit?: "cover" | "contain";
  /** A primeira imagem da página carrega com prioridade; as demais, sob demanda. */
  priority?: boolean;
  marked?: boolean;
  className?: string;
}

/** Foto em quadro 3:4 com espaço reservado; mostra "Imagem indisponível" se o arquivo faltar. */
export function ProductPhoto({ src, alt, fit = "cover", priority = false, marked = true, className }: ProductPhotoProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn("relative aspect-[3/4] w-full overflow-hidden bg-secondary", className)}>
      {failed ? (
        <p className="flex h-full items-center justify-center p-4 text-center text-sm text-secondary-foreground">
          Imagem indisponível
        </p>
      ) : (
        <img
          src={src}
          alt={alt}
          width={480}
          height={640}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn("h-full w-full", fit === "cover" ? "object-cover" : "object-contain")}
        />
      )}
      {marked ? (
        <span className="absolute bottom-2 left-2 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-card-foreground">
          Foto ilustrativa
        </span>
      ) : null}
    </div>
  );
}
