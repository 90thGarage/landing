import Link from 'next/link';
import './not-found.css';

export default function NotFound() {
  return (
    <main className="nf">
      <p className="nf-code">404</p>
      <h1 className="nf-title">This page doesn&apos;t exist.</h1>
      <Link href="/" className="nf-link">
        Back home
      </Link>
    </main>
  );
}
