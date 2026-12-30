import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import './screen-three.css';

// Replace this placeholder with the final letter when its text is ready.
const LETTER_BODY = '[LETTER CONTENT PLACEHOLDER]';
const LETTER_SIGN_OFF = '[YOUR SIGN-OFF PLACEHOLDER]';

// Official Taylor Swift YouTube lyric video for “invisible string”.
const YOUTUBE_VIDEO_ID = 'OuFnpmGwg5k';

function PersonalLetter() {
  return <article className="letter-paper" aria-labelledby="personal-letter-heading">
    <p className="letter-salutation" id="personal-letter-heading">DEAR BABI,</p>
    <p className="letter-body">{LETTER_BODY}</p>
    <p className="letter-signoff-label">WITH LOVE,</p>
    <p className="letter-signoff">{LETTER_SIGN_OFF}</p>
  </article>;
}

function YouTubePlayer() {
  return <aside className="letter-music" aria-label="Theme song">
    <span className="letter-music-kicker">THE THEME SONG</span>
    <h2>invisible string</h2>
    <p className="letter-music-artist">Taylor Swift</p>
    <div className="letter-video-frame">
      <iframe
        title="Taylor Swift — invisible string (Official Lyric Video)"
        src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&playsinline=1&rel=0`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        loading="lazy"
      />
    </div>
    <p className="letter-play-hint">If playback doesn’t start, press Play in YouTube.</p>
  </aside>;
}

function LetterEnvelope({ onOpen, reduceMotion }) {
  return <motion.button
    type="button"
    className="letter-envelope"
    onClick={onOpen}
    aria-label="Open your letter"
    initial={false}
    animate={{ opacity: 1, y: 0 }}
    whileHover={reduceMotion ? undefined : { y: -3 }}
    whileTap={reduceMotion ? undefined : { scale: .99 }}
  >
    <span className="envelope-heading">YOU HAVE A LETTER, BABI</span>
    <span className="envelope-support">I wrote something for you...</span>
    <span className="envelope-fold" aria-hidden="true" />
    <span className="envelope-action">OPEN YOUR LETTER <span aria-hidden="true">→</span></span>
  </motion.button>;
}

export function ScreenThree() {
  const [opened, setOpened] = useState(false);
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : .62;

  return <main className="letter-screen">
    {!opened ? <LetterEnvelope onOpen={() => setOpened(true)} reduceMotion={reduceMotion} /> : <motion.section
      className="letter-reveal"
      aria-label="Your letter and theme song"
      initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, ease: 'easeOut' }}
    >
      <motion.div className="letter-reveal-flap" aria-hidden="true" initial={{ rotateX: 0 }} animate={{ rotateX: -180 }} transition={{ duration: reduceMotion ? 0 : .42, ease: 'easeInOut' }} />
      <PersonalLetter />
      <YouTubePlayer />
    </motion.section>}
  </main>;
}
