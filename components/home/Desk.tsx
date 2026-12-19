import { Check, Ellipsis } from 'lucide-react';

// Small, fictional portraits for the illustrative calendar and enquiry views.
export function Portrait({ index }: { index: number }) {
  const [paper, skin, hair, shirt] = [
    ['#f4cdaf', '#e9a376', '#442826', '#ecf3ff'],
    ['#c2dce5', '#9c5841', '#201c23', '#253c57'],
    ['#f3cfc1', '#f6c3ab', '#a9642a', '#334cb8'],
  ][index];
  return <svg viewBox="0 0 44 44" className="portrait" aria-hidden="true">
    <rect width="44" height="44" fill={paper} />
    {index !== 1 && <path fill={hair} d="M4 44Q8 35 8 20C7 1 35-2 35 18Q36 34 42 44Z" />}
    <path fill={shirt} d="M3 46Q4 35 18 32H26Q40 34 41 46Z" />
    <path fill={skin} d="M18 27V33Q22 40 26 33V27Z" />
    <path d="M18 27V32Q22 36 26 30V27Z" fill="#562415" opacity=".22" />
    <path fill={skin} d="M11 19C10 2 34 2 33 19L32 24Q28 32 22 32Q16 32 12 24Z" />
    <path fill={hair} d={[
      'M10 25Q11 5 18 7C30 1 37 15 32 24L30 17Q23 16 19 10Q18 15 13 17Z',
      'M11 21C9 17 7 8 14 8Q16 2 21 5Q27 1 30 6Q36 6 33 22L30 14L14 14ZM12 23Q22 35 32 22Q31 32 22 33Q14 32 12 23',
      'M10 24C6 7 23 0 28 8C36 9 35 21 34 25L29 14Q26 14 25 10Q21 17 13 18Z',
    ][index]} />
    <path stroke="#3b2424" strokeLinecap="round" strokeWidth="1.6" d="M17.2 20v1m9.6-1v1" />
    <path fill="#fff" d="M18 25q4 1 8 0q-4 6-8 0" />
    {index === 1 && <g stroke="#201c23" fill="none" strokeWidth="1.2"><circle cx="17" cy="20" r="4"/><circle cx="27" cy="20" r="4"/><path d="M21 20h2"/></g>}
  </svg>;
}

export function Avatars() {
  return <div className="avatars" aria-hidden="true">{[0, 1, 2].map(i =>
    <span key={i}><Portrait index={i} /></span>)}</div>;
}

export function Tick() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path className="tick-line" pathLength="1" d="m4.5 12.3 5 5.1 10-10.8" />
  </svg>;
}

export function Note() {
  return <div className="post-it" aria-hidden="true">
    <i className="pushpin" />
    {/* Hand-lettered “Follow up on Friday!” */}
    <svg viewBox="0 0 162 118" fill="none" stroke="#242327" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(-4 80 40) skewX(-8)">
        <path d="M21 19Q29 13 44 14M27 18Q23 33 21 46M17 33Q27 29 36 29"/>
        <path d="M47 29C38 23 30 44 39 43C48 42 49 27 44 29C43 34 47 36 52 32M51 40C62 28 67 3 59 15Q47 47 55 43Q61 41 65 34C75 21 77 6 71 14Q60 45 67 42L74 36"/>
        <path d="M85 28C76 23 68 45 77 42C86 40 87 24 82 28Q82 34 90 31M92 27C87 48 94 45 100 30Q97 50 107 35Q112 27 109 26"/>
        <path d="M125 26C114 48 127 43 134 27Q128 48 139 36M144 26Q139 42 136 53M142 34C156 13 158 43 143 41" />
        <path d="M27 72C19 64 11 88 20 86C30 84 29 66 24 71Q24 77 32 74M35 71L32 86Q47 59 43 77Q41 91 51 80"/>
        <path d="M62 61Q72 57 86 58M68 61L62 87M58 75L77 72M81 73L78 87Q84 68 91 73M96 72Q88 94 101 81M98 64L99 63"/>
        <path d="M115 72C103 64 96 97 110 82Q117 73 120 56Q109 96 122 79M135 72C127 63 114 92 127 85Q132 81 135 72Q128 92 140 81M143 71C136 92 147 86 153 70C149 91 140 109 134 101Q129 97 151 84M164 59L159 78M157 85L157 86"/>
      </g>
      <path d="M28 102Q63 92 114 95M53 106Q77 100 99 100" stroke="#2862de" strokeWidth="3.4"/>
    </svg>
  </div>;
}

export function Calendar() {
  return <div className="calendar-paper">
    <i /><i />
    <strong>October</strong>
    <div className="week">{'MTWTFSS'.split('').map((day, i) => <span key={i}>{day}</span>)}
      {[12, 13, 14, 15, 16, 17, 18].map(day => <b key={day} data-today={day === 14}>{day}</b>)}
    </div>
  </div>;
}

export function Clock() {
  return <div className="time-tile"><div className="clock-face"><i /></div></div>;
}

export function Envelope() {
  return <div className="envelope">
    <div className="letter"><span><i><Check size={13} strokeWidth={3} /></i>Follow-up sent</span><b /><b /></div>
    <div className="folds" />
    <div className="mail-count">1</div>
  </div>;
}

export function Appointments() {
  return <div className="appointment-stack">
    <div className="booking-sheet">
      <div className="booking-top"><span><i />Confirmed</span><Ellipsis size={18} /></div>
      <strong>Discovery call</strong>
      <div className="slot">Wed, 14 Oct <i /> 10:00 – 10:30</div>
      <div className="booking-bottom"><Avatars /><svg viewBox="0 0 30 24" width="27" aria-hidden="true">
        <path d="M20 9L28 3Q30 2 30 4V20Q30 22 28 21L20 15" fill="#13a568"/>
        <path fill="#2881f1" d="M0 6L6 0H16V6H6V18H16V24H3Q0 24 0 21Z" />
        <path fill="#ffc107" d="M16 0H19Q22 0 22 3V9L16 13Z"/>
        <path fill="#f15043" d="M0 6L6 0V6Z"/>
        <path fill="#0ea564" d="M6 18H16V12L22 15V21Q22 24 19 24H6Z"/>
        <path fill="#13854a" d="M16 12L22 7V17Z"/>
      </svg></div>
    </div>
  </div>;
}

export function Desk() {
  return <div className="desk" aria-hidden="true">
    <div className="prop prop-note"><Note /></div>
    <div className="prop prop-calendar"><Calendar /><Clock /></div>
    <div className="prop prop-booking"><Appointments /></div>
    <div className="prop prop-mail"><Envelope /></div>
  </div>;
}
