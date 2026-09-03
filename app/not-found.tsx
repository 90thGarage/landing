'use client';

import Link from 'next/link';
import { HomeShell } from './components/HomeShell';
import { useT } from './components/i18n';

export default function NotFound() {
  const t = useT();
  return (
    <HomeShell screenLabel='404'>
      {() => (
        <section style={{ minHeight: '100svh', padding: '120px var(--page-right) 80px var(--page-left)', color: 'var(--old-white)' }}>
          <p>404</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 7vw, 80px)' }}>{t.common.notFoundTitle}</h1>
          <p>{t.common.notFoundBody}</p>
          <Link href='/' style={{ display: 'inline-block', marginTop: 24, color: 'var(--vintage-gold)' }}>{t.common.backHome}</Link>
        </section>
      )}
    </HomeShell>
  );
}
