'use client';

export default function AutoOpenReport({ sessionId }: { sessionId: string }) {
  const reportUrl = `/results?session_id=${sessionId}`;

  return (
    <a
      href={reportUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)] text-center mb-3"
    >
      View My Report →
    </a>
  );
}
