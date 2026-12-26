'use client';

import { useRef, useState, type MouseEvent } from 'react';
import { Play } from 'lucide-react';
import { trackPublicAction } from '@/lib/search-entry';
import styles from './application.module.css';

const movie = '/application/compel-case-study.mp4';

export function Film() {
  const player = useRef<HTMLVideoElement>(null);
  const started = useRef(false);
  const completed = useRef(false);
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);

  function play(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const video = player.current;
    if (!video) return;
    event.preventDefault();
    setActive(true);
    video.controls = true;
    video.focus({ preventScroll: true });
    void video.play().catch(error => {
      if (error.name === 'NotAllowedError' || error.name === 'AbortError') return;
      setFailed(true);
    });
  }

  return <div className={styles.player}>
    <video ref={player} width="1280" height="720" controls={active} playsInline preload="none"
      aria-label="Aymen explains the free funnel rebuild and 60 days of management"
      poster="/application/flow.webp"
      onPlaying={() => {
        if (started.current) return;
        started.current = true;
        trackPublicAction('case_study_video_start');
      }}
      onEnded={() => {
        if (completed.current) return;
        completed.current = true;
        trackPublicAction('case_study_video_complete');
      }}
      onError={() => setFailed(true)}>
      <source media="(max-width: 700px)" src="/application/compel-case-study-mobile.mp4" type="video/mp4" />
      <source src={movie} type="video/mp4" />
      <track src="/application/captions.vtt" label="English" kind="captions" srcLang="en" />
    </video>
    {!active && !failed && <a href={movie} onClick={play} className={styles.play}
      aria-label="Play Aymen’s case study overview, 1 minute 11 seconds">
      <span className={styles.disc}><Play size={35} strokeWidth={1.6} fill="currentColor" aria-hidden="true" /></span>
      <span className={styles.host}>
        <span className={styles.photo} />
        <span>Aymen Dellas<small>Founder of Compel</small></span>
      </span>
      <span className={styles.duration}>1:11</span>
    </a>}
    {failed && <div className={styles.fallback} role="alert">
      The video couldn’t load. <a href={movie}>Open the video directly</a>
    </div>}
  </div>;
}
