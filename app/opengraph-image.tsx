import { ImageResponse } from 'next/og';

export const alt = 'Competitor Review Spy: See How Your Google Reviews Compare';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#080808',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '80px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: '#3a1010',
            color: '#FF3232',
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: 'uppercase',
            borderRadius: 999,
            padding: '10px 22px',
            marginBottom: 28,
          }}
        >
          Live Google Data
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: 68,
            fontWeight: 800,
            color: '#F5F2EB',
            lineHeight: 1.05,
            marginBottom: 24,
          }}
        >
          <span>Are your competitors</span>
          <span style={{ color: '#FF3232' }}>beating you</span>
          <span>on Google reviews?</span>
        </div>
        <div style={{ display: 'flex', fontSize: 26, color: '#b9b4aa', marginBottom: 36 }}>
          Ratings, response rate, and review volume, side by side.
        </div>
        <div
          style={{
            display: 'flex',
            background: '#FF3232',
            color: '#ffffff',
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 1,
            textTransform: 'uppercase',
            borderRadius: 12,
            padding: '16px 28px',
          }}
        >
          Spy on my competitors, $9
        </div>
      </div>
    ),
    { ...size }
  );
}
