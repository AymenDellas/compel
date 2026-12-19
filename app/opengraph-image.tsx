import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { hero } from '@/content/home';

export const runtime = 'nodejs';
export const alt = `Compel. ${hero.lines.join(' ')}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  const font = await readFile(path.join(process.cwd(), 'app/fonts/Manrope-Medium.ttf'));
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      width: '100%', height: '100%', backgroundColor: '#fff', color: '#11131a', fontFamily: 'Manrope',
      backgroundImage: 'linear-gradient(120deg,#bedaff 0%,#fafcff 30%,#ffffff 68%,#ffcfbd 100%)' }}>
      <div style={{ display: 'flex', fontSize: 48, letterSpacing: '-3px' }}>compel<span style={{color: '#245eff'}}>.</span></div>
      <div style={{ display: 'flex', textAlign: 'center', width: 870, marginTop: 55, fontSize: 78, letterSpacing: '-4px', lineHeight: 1.08 }}>
        {hero.lines.join(' ')}
      </div>
      <div style={{ display: 'flex', marginTop: 42, fontSize: 26, color: '#214fc5' }}>{hero.audience}</div>
    </div>,
    { ...size, fonts: [{ name: 'Manrope', data: font, weight: 500 }] }
  );
}
