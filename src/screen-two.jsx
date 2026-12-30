import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Film, Gamepad2, Heart, MapPin, Phone, Trophy } from 'lucide-react';
import './screen-two.css';

const artworkIcons = {
  phone: Phone,
  game: Gamepad2,
  film: Film,
  connection: Heart,
  growth: Trophy,
  explore: MapPin,
};

function MissionArtwork({ kind, number }) {
  const Icon = artworkIcons[kind] || StarFallback;
  return <span className={`mission-art mission-art-${number}`} aria-hidden="true">
    <span className="mission-art-burst" />
    <Icon className="mission-art-icon" size={34} strokeWidth={1.8} />
  </span>;
}

function StarFallback(props) {
  return <Trophy {...props} />;
}

function MissionCard({ mission, index, expanded, accepted, onToggle, onAccept, reduceMotion }) {
  const detailId = `mission-details-${mission.id}`;
  return <motion.article layout={!reduceMotion} className={`mission-card mission-card-${mission.accent}${mission.featured ? ' mission-card-featured' : ''}${expanded ? ' is-expanded' : ''}`} transition={{ layout: { duration: reduceMotion ? 0 : .26, ease: 'easeOut' } }}>
    <button className="mission-card-trigger" type="button" onClick={onToggle} aria-expanded={expanded} aria-controls={expanded ? detailId : undefined} aria-label={`${expanded ? 'Hide' : 'Reveal'} ${mission.title}`}>
      <span className="mission-card-topline">
        <span className="mission-number">{mission.number}</span>
        {mission.category && <span className="mission-category">{mission.category}</span>}
      </span>
      <span className="mission-card-main">
        <span className="mission-card-copy">
          <strong className="mission-title">{mission.title}</strong>
          {mission.teaser && <span className="mission-teaser">{mission.teaser}</span>}
        </span>
        <MissionArtwork kind={mission.artwork} number={index + 1} />
      </span>
      <span className="mission-reveal">{expanded ? 'CLOSE MISSION' : 'TAP TO REVEAL'} <ArrowRight size={14} aria-hidden="true" /></span>
    </button>
    <AnimatePresence initial={false}>
      {expanded && <motion.div id={detailId} className="mission-details" initial={{ opacity: 0, height: reduceMotion ? 'auto' : 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: reduceMotion ? 0 : .24 }}>
        <h3>{mission.expandedHeading}</h3>
        <p>{mission.message}</p>
        <p className="mission-objective"><b>OBJECTIVE:</b> {mission.objective}</p>
        <button className={`mission-accept${accepted ? ' is-accepted' : ''}`} type="button" onClick={onAccept} aria-pressed={accepted}>
          {accepted ? 'MISSION ACCEPTED ✓' : 'MISSION ACCEPTED!'}
        </button>
        <span className="mission-accept-note">{accepted ? 'Glad this one sounds fun.' : 'Optional · accepting is not completing.'}</span>
      </motion.div>}
    </AnimatePresence>
  </motion.article>;
}

export function ScreenTwo({ data }) {
  const reduceMotion = useReducedMotion();
  const missions = Array.isArray(data?.missions) ? data.missions : [];
  const [expandedIds, setExpandedIds] = useState([]);
  const [acceptedIds, setAcceptedIds] = useState([]);
  const [navigating, setNavigating] = useState(false);

  const toggleMission = (id) => setExpandedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const acceptMission = (id) => setAcceptedIds((current) => current.includes(id) ? current : [...current, id]);
  const viewMissions = () => document.getElementById('mission-board')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });

  const continueToScreenThree = async () => {
    if (navigating) return;
    setNavigating(true);
    try {
      const response = await fetch('/api/screen-three', { cache: 'no-store' });
      if (response.status === 401) window.location.assign('/anniversary');
      else if (response.ok) window.location.assign('/screen/3');
      else setNavigating(false);
    } catch { setNavigating(false); }
  };

  return <main className="mission-screen">
    <div className="mission-page">
      <header className="mission-page-header">
        <div className="mission-edition-row"><span className="mission-issue">{data?.issue}</span><span className="mission-edition">{data?.edition}</span></div>
        <h1>{data?.title}</h1>
        {data?.subtitle && <p>{data.subtitle}</p>}
      </header>

      <section className="mission-briefing" aria-labelledby="mission-briefing-heading">
        <div className="mission-briefing-copy">
          <span className="mission-briefing-tag">MISSION BRIEFING</span>
          <h2 id="mission-briefing-heading">{data?.briefingHeading}</h2>
          <p>{data?.briefingMessage}</p>
          <button className="mission-view-button" type="button" onClick={viewMissions}>{data?.briefingAction} <ArrowRight size={16} aria-hidden="true" /></button>
        </div>
        <figure className="mission-briefing-art">
          <img src="/spiderman-and-spider-gwen.png" alt="Spider-Man and Spider-Gwen together" />
          <figcaption>YOUR PARTNER IN ADVENTURE</figcaption>
        </figure>
      </section>

      <section className="mission-board-section" id="mission-board" aria-labelledby="mission-board-heading">
        <div className="mission-board-heading">
          <span className="mission-section-label">SIX MISSIONS · ONE TEAM</span>
          <h2 id="mission-board-heading">{data?.boardHeading}</h2>
        </div>
        <div className="mission-grid">
          {missions.map((mission, index) => <MissionCard
            key={mission.id}
            mission={mission}
            index={index}
            expanded={expandedIds.includes(mission.id)}
            accepted={acceptedIds.includes(mission.id)}
            onToggle={() => toggleMission(mission.id)}
            onAccept={() => acceptMission(mission.id)}
            reduceMotion={reduceMotion}
          />)}
        </div>
      </section>

      <section className="mission-final-panel" aria-labelledby="mission-final-heading">
        <span className="mission-final-label">{data?.finalPanel?.label}</span>
        <h2 id="mission-final-heading">{data?.finalPanel?.heading}</h2>
        <p className="mission-final-secondary">{data?.finalPanel?.secondaryHeading}</p>
        <p className="mission-final-reveal">{data?.finalPanel?.reveal}</p>
        <p className="mission-final-message">{data?.finalPanel?.message}</p>
        <strong className="mission-final-closing">{data?.finalPanel?.closing}</strong>
        <button className="mission-continue" type="button" onClick={continueToScreenThree} disabled={navigating} aria-label="Continue to Our Song">
          <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </section>
    </div>
  </main>;
}
