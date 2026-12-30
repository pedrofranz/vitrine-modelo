import { storeInfo } from "@/lib/store-info";

const linkStyle = "inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-3 font-semibold text-primary hover:bg-muted";

export function StoreChannels() {
  return storeInfo.channels.length > 0 && (
    <ul className="flex flex-wrap gap-2">
      {storeInfo.channels.map(({ label, url, detail }) => (
        <li key={url ?? label}>
          {url ? (
            <a className={linkStyle} href={url} target="_blank" rel="noopener noreferrer">
              {label}{detail && <span className="ml-2 text-sm">{detail}</span>}
            </a>
          ) : (
            <div className="rounded-lg border border-border bg-card px-3 py-2">
              <p className="font-semibold">{label}</p>
              {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function StoreAddress() {
  const location = storeInfo.location;
  if (!location) return null;
  return <address className="not-italic">
    <strong>{location.venue}</strong>
    <p>{[location.street, location.shop, location.district, location.city].filter(Boolean).join(", ")}</p>
    {location.hours && <p>{location.hours}</p>}
  </address>;
}

export function StoreLocation() {
  const location = storeInfo.location;
  if (!location) return null;
  return <section id="onde-estamos" aria-labelledby="local-title" className="rounded-xl border border-border bg-card p-5">
    <h2 id="local-title" className="mb-3 text-3xl">Onde estamos</h2>
    <StoreAddress />
    <div className="mt-3 flex flex-wrap gap-2">
      {location.mapsUrl && <a className={linkStyle} href={location.mapsUrl} target="_blank" rel="noopener noreferrer">Abrir no mapa</a>}
      {location.directionsUrl && <a className={linkStyle} href={location.directionsUrl} target="_blank" rel="noopener noreferrer">Ver como chegar</a>}
    </div>
  </section>;
}

export function StoreReviews() {
  if (!storeInfo.showReviewPlaceholder) return null;
  return <section className="site-container py-6 text-primary-foreground" aria-labelledby="reviews-title">
    <h2 id="reviews-title" className="text-3xl">Avaliações</h2>
    <p className="mt-2">Espaço demonstrativo reservado a avaliações reais e autorizadas.</p>
  </section>;
}
