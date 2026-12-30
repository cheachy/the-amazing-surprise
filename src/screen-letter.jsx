import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import './screen-letter.css';

// Add the personal letter and sign-off here when they're ready.
const LETTER_BODY = '[LETTER CONTENT PLACEHOLDER]';
const LETTER_SIGN_OFF = '[YOUR SIGN-OFF PLACEHOLDER]';

// Verified Spotify track: Taylor Swift, “invisible string”.
const SPOTIFY_TRACK_URL = 'https://open.spotify.com/track/5r3lVaW6bGDCalsJsxXoIh';

function PersonalLetter() {
  return <article className="letter-paper" aria-labelledby="personal-letter-heading">
    <p className="letter-salutation" id="personal-letter-heading">DEAR BABI,</p>
    {LETTER_BODY && <p className="letter-body">{LETTER_BODY}</p>}
    {LETTER_SIGN_OFF && <>
      <p className="letter-signoff-label">WITH LOVE,</p>
      <p className="letter-signoff">{LETTER_SIGN_OFF}</p>
    </>}
  </article>;
}

function SpotifyPlayer() {
  return <aside className="letter-music" aria-label="Theme song">
    <span className="letter-music-kicker">THE THEME SONG</span>
    <h2>invisible string</h2>
    <p className="letter-music-artist">Taylor Swift</p>
    <a className="letter-spotify-link" href={SPOTIFY_TRACK_URL} target="_blank" rel="noreferrer">
      <span className="letter-spotify-icon" aria-hidden="true">♫</span>
      <span><b>OPEN IN SPOTIFY</b><small>Play the full track while reading</small></span>
      <span className="letter-spotify-arrow" aria-hidden="true">↗</span>
    </a>
    <p className="letter-play-hint">Play this full in your Spotify while reading.</p>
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

  return <motion.main
    className="letter-screen"
    initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduceMotion ? 0 : .38, ease: 'easeOut' }}
  >
    {!opened ? <LetterEnvelope onOpen={() => setOpened(true)} reduceMotion={reduceMotion} /> : <motion.section
      className="letter-reveal"
      aria-label="Your letter and theme song"
      initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, ease: 'easeOut' }}
    >
      <motion.div className="letter-reveal-flap" aria-hidden="true" initial={{ rotateX: 0 }} animate={{ rotateX: -180 }} transition={{ duration: reduceMotion ? 0 : .42, ease: 'easeInOut' }} />
      <PersonalLetter />
      <SpotifyPlayer />
    </motion.section>}
  </motion.main>;
}
