import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="border-t border-cream-border px-6 py-8 text-center">
      <p className="text-cream-muted text-xs">
        © {new Date().getFullYear()} Competitor Review Spy
      </p>
      <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-cream-muted">
        <Link href="/privacy" className="hover:text-red-accent transition-colors">
          Privacy policy
        </Link>
        <Link href="/terms" className="hover:text-red-accent transition-colors">
          Terms of service
        </Link>
        <a
          href="mailto:support@competitor-review-spy.com"
          className="hover:text-red-accent transition-colors"
        >
          support@competitor-review-spy.com
        </a>
      </p>
    </footer>
  );
}
