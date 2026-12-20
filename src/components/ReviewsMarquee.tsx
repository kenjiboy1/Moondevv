import { Star } from 'lucide-react';

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  initials: string;
  product: string;
  rating: number;
  text: string;
}

// Voorbeeldrecensies (vervang eenvoudig door echte klantreviews)
export const PREVIEW_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Milan V.',
    role: 'Owner · Noordstad RP',
    initials: 'MV',
    product: 'Today Remake',
    rating: 5,
    text: 'Superstrak opgezet en draaide binnen tien minuten op onze server. Logo en kleuren waren zo aangepast.',
  },
  {
    id: 'rev-2',
    name: 'Daan K.',
    role: 'Developer · Havenwijk',
    initials: 'DK',
    product: 'Foxility Testserver',
    rating: 5,
    text: 'Echt de oude OG vibe terug. Alles zit logisch in elkaar en voelt meteen vertrouwd aan.',
  },
  {
    id: 'rev-3',
    name: 'Sander B.',
    role: 'Co-owner · Dijkzicht RP',
    initials: 'SB',
    product: 'Today Remake',
    rating: 5,
    text: 'Nette code, lage resmon en snelle reactie in Discord toen we een korte vraag hadden.',
  },
  {
    id: 'rev-4',
    name: 'Jesse M.',
    role: 'Owner · Veldstad',
    initials: 'JM',
    product: 'Foxility Testserver',
    rating: 5,
    text: 'Geen gedoe met halve bestanden. Direct kunnen testen en spelers vonden het meteen top.',
  },
  {
    id: 'rev-5',
    name: 'Timo R.',
    role: 'Admin · Kronenburg RP',
    initials: 'TR',
    product: 'Today Remake',
    rating: 4,
    text: 'Heel tevreden met het ontwerp en de snelheid. Voor deze prijs echt een aanrader.',
  },
  {
    id: 'rev-6',
    name: 'Lucas D.',
    role: 'Developer · Zomerstad',
    initials: 'LD',
    product: 'Foxility Testserver',
    rating: 5,
    text: 'Precies zoals beloofd, schoon geleverd en netjes geholpen via het ticket.',
  },
];

export function ReviewsMarquee() {
  const track = [...PREVIEW_REVIEWS, ...PREVIEW_REVIEWS];

  return (
    <div
      className="review-marquee-wrap relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]"
      aria-label="Doorlopende recensies"
    >
      <div className="review-marquee-track flex w-max gap-5 pr-5">
        {track.map((review, idx) => (
          <article
            key={`${review.id}-${idx}`}
            aria-hidden={idx >= PREVIEW_REVIEWS.length}
            className="flex w-[310px] shrink-0 flex-col rounded-2xl border border-[#2a2a36] bg-[#111114]/90 p-5 backdrop-blur-md transition-colors duration-200 hover:border-[#8B5CF6]/55 hover:bg-[#16161d]/94 sm:w-[340px]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-0.5" aria-label={`${review.rating} van 5 sterren`}>
                {Array.from({ length: 5 }).map((_, starIdx) => (
                  <Star
                    key={starIdx}
                    className={`h-3.5 w-3.5 ${
                      starIdx < review.rating
                        ? 'fill-[#FDE68A] text-[#FDE68A]'
                        : 'text-[#3f3f46]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[11px] text-[#8E8E98] truncate">
                {review.product}
              </span>
            </div>

            <p className="mt-3.5 flex-1 text-sm leading-[1.6] text-[#D4D4D8]">
              &ldquo;{review.text}&rdquo;
            </p>

            <div className="mt-5 flex items-center gap-3 border-t border-[#23232c] pt-4">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 font-mono text-xs font-semibold text-[#DDD6FE]">
                {review.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#F4F4F5]">
                  {review.name}
                </p>
                <p className="truncate text-xs text-[#8E8E98]">{review.role}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
