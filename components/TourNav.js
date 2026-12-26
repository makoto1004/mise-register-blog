import Link from 'next/link';
import { TOURS } from '@/lib/tours';

// 「お店の中を見てまわろう」の 4 つの編を行き来する小さな一覧（2026-12-24）。今いる編は印をつけ、リンクにしない
export default function TourNav({ current }) {
  return (
    <nav className="tour-nav" aria-label="ほかのお店も見てまわる">
      <p className="tour-nav-title">ほかのお店も見てまわる</p>
      <ul className="tour-nav-list">
        {TOURS.map((t) => (
          <li key={t.slug}>
            {t.slug === current ? (
              <span className="tour-nav-item current" aria-current="page">
                {t.name}
              </span>
            ) : (
              <Link href={`/${t.slug}`} className="tour-nav-item">
                {t.name}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
