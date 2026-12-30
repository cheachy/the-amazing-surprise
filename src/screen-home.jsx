import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Lock, Wifi, WifiOff } from 'lucide-react';
import { ScreenTwo } from './screen-side-quests.jsx';
import { ScreenThree } from './screen-letter.jsx';
import { AnniversaryGate } from './anniversary-gate.jsx';

const emptyCountdown = { days: '—', hours: '—', minutes: '—', seconds: '—' };

function getParts(milliseconds) {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  return {
    days: String(Math.floor(total / 86400)).padStart(2, '0'),
    hours: String(Math.floor((total % 86400) / 3600)).padStart(2, '0'),
    minutes: String(Math.floor((total % 3600) / 60)).padStart(2, '0'),
    seconds: String(total % 60).padStart(2, '0'),
  };
}

export function App() {
  const [clock, setClock] = useState(null);
  const [now, setNow] = useState(0);
  const [screenTwo, setScreenTwo] = useState(null);
  const [screenThree, setScreenThree] = useState(null);
  const [route, setRoute] = useState(() => ['/side-quests', '/screen/2'].includes(window.location.pathname) ? 'screen-two' : ['/letter', '/screen/3'].includes(window.location.pathname) ? 'screen-three' : window.location.pathname === '/anniversary' ? 'anniversary' : 'cover');

  useEffect(() => {
    let alive = true;
    const sync = async () => {
      try {
        const response = await fetch('/api/time', { cache: 'no-store' });
        if (!response.ok) throw new Error('time unavailable');
        const data = await response.json();
        const serverNow = Date.parse(data.serverNow);
        const releaseAt = Date.parse(data.releaseAt);
        if (!Number.isFinite(serverNow) || !Number.isFinite(releaseAt)) throw new Error('invalid time');
        if (alive) { setClock({ serverNow, releaseAt, receivedAt: Date.now(), unlocked: data.unlocked === true }); setNow(serverNow); }
      } catch {
        if (alive) { setClock(null); setNow(0); }
      }
    };
    sync();
    const resync = window.setInterval(sync, 5_000);
    return () => { alive = false; window.clearInterval(resync); };
  }, []);

  useEffect(() => {
    if (window.location.pathname === '/screen/2') window.history.replaceState(null, '', '/side-quests');
    else if (window.location.pathname === '/screen/3') window.history.replaceState(null, '', '/letter');
    const screenNumber = ({ '/side-quests': 2, '/screen/2': 2, '/letter': 3, '/screen/3': 3 })[window.location.pathname];
    if (!screenNumber) return undefined;
    let alive = true;
    fetch(`/api/screen-${['', '', 'two', 'three'][screenNumber]}`, { cache: 'no-store' }).then(async (response) => {
      if (response.status === 401) {
        if (alive) {
          window.history.replaceState(null, '', '/anniversary');
          setRoute('anniversary');
        }
        return null;
      }
      if (!response.ok) throw new Error('screen locked');
      return response.json();
    }).then((data) => {
      if (!alive || !data) return;
      if (screenNumber === 2) setScreenTwo(data);
      else setScreenThree(data);
    }).catch(() => {
      if (!alive) return;
      window.history.replaceState(null, '', '/');
      setRoute('cover');
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (route !== 'anniversary' || !clock || clock.unlocked) return;
    window.history.replaceState(null, '', '/');
    setRoute('cover');
  }, [route, clock]);

  useEffect(() => {
    if (!clock) return undefined;
    const tick = window.setInterval(() => setNow(clock.serverNow + (Date.now() - clock.receivedAt)), 250);
    return () => window.clearInterval(tick);
  }, [clock]);

  const unlocked = Boolean(clock?.unlocked);
  const parts = clock ? getParts(clock.releaseAt - now) : emptyCountdown;

  const proceed = async () => {
    if (!unlocked) return;
    try {
      const response = await fetch('/api/time', { cache: 'no-store' });
      if (!response.ok) return;
      const serverState = await response.json();
      if (serverState.unlocked === true) window.location.assign('/anniversary');
    } catch {
      // Stay on the cover when the server cannot verify access.
    }
  };

  if (route === 'screen-two' && screenTwo) return <ScreenTwo data={screenTwo} />;
  if (route === 'screen-three' && screenThree) return <ScreenThree data={screenThree} />;
  if ((route === 'screen-two' && !screenTwo) || (route === 'screen-three' && !screenThree)) return null;
  if (route === 'anniversary' && unlocked) return <AnniversaryGate />;

  return <motion.main
    className="cover-shell"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: .4, ease: 'easeOut' }}
  >
    <div className="paper-grain" aria-hidden="true" />
    <div className="cover-frame">
      <div className="cover-content">
        <section className="title-stack" aria-label="The Amazing Surprise">
          <motion.div className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}>A SPECIAL NEW YEAR’S EDITION</motion.div>
          <motion.h1 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .08 }}><span>THE</span><span className="title-amazing">AMAZING</span><span className="title-surprise">SURPRISE<span className="bang">!</span></span></motion.h1>
          <div className="subtitle"><span className="subtitle-rule" />A surprise web application inspired by comic Spider Man.<span className="subtitle-rule" /></div>
          <div className="impact-label"><span>ISSUE 001</span><b>OUR FIRST<br />NEW YEAR</b><i aria-hidden="true">✦</i></div>
        </section>
        <div className="hero-stage"><div className="burst burst-one" /><div className="burst burst-two" /><div className="hero-halo"><img className="hero-art" src="/spiderman.png" alt="Spider-Man hanging upside down inside the circular comic cover" /></div><div className="hero-caption">A STORY WORTH<br />FINDING AGAIN</div></div>
      </div>
      <div className="countdown-group">
        <section className="countdown-panel" aria-live="polite">
          <div className="countdown-heading"><span className="web-spark">✳</span><span>{!clock ? 'CHECKING THE CLOCK' : unlocked ? 'HAPPY NEW YEAR!' : 'WAIT FOR THE SURPRISE'}</span><span className="web-spark">✳</span></div>
          {clock ? <div className="countdown-grid">{Object.entries(parts).map(([label, value]) => <div className="time-unit" key={label}><span className="time-value">{value}</span><span className="time-label">{label}</span></div>)}</div> : <div className="offline-line"><WifiOff size={16} strokeWidth={2.5} /> Connect to the internet to check the release time.</div>}
          <div className="release-line">JAN 01, 2027 <span>·</span> 12:00 AM <span>·</span> PERTH, WESTERN AUSTRALIA</div>
        </section>
        <motion.button type="button" className={`proceed-button${unlocked ? ' is-unlocked' : ''}`} disabled={!unlocked} onClick={proceed} aria-label={unlocked ? 'Proceed to Screen 2' : 'Locked until release'} initial={false} animate={unlocked ? 'unlocked' : 'locked'} variants={{ locked: { scale: 1 }, unlocked: { scale: [0.86, 1] } }} transition={{ type: 'spring', stiffness: 260, damping: 27 }} whileHover={unlocked ? { y: -2 } : undefined}>
          <AnimatePresence mode="wait" initial={false}>
            {unlocked
              ? <motion.span key="arrow" className="proceed-icon" initial={{ opacity: 0, rotate: -35 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 35 }} transition={{ duration: .22 }}><ArrowRight size={20} strokeWidth={2.4} aria-hidden="true" /></motion.span>
              : <motion.span key="lock" className="proceed-icon" initial={{ opacity: 1, rotate: 0 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 35 }} transition={{ duration: .18 }}><Lock size={18} strokeWidth={2} aria-hidden="true" /></motion.span>}
          </AnimatePresence>
        </motion.button>
      </div>
      <div className="web-corner web-corner-left" aria-hidden="true" /><div className="web-corner web-corner-right" aria-hidden="true" />
    </div>
    <div className="screen-reader-status" role="status">{clock ? <><Wifi size={1} /> Release status verified by server.</> : 'Waiting for server time verification.'}</div>
  </motion.main>;
}
