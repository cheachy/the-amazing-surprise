import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check, Heart, Loader } from 'lucide-react';

export function AnniversaryGate() {
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (status !== 'success') return undefined;
    const timer = window.setTimeout(() => window.location.assign('/screen/2'), 850);
    return () => window.clearTimeout(timer);
  }, [status]);

  const submit = async (event) => {
    event.preventDefault();
    if (status !== 'idle') return;
    const startedAt = Date.now();
    setStatus('checking');
    setMessage('');
    let resultState = 'error';
    try {
      const response = await fetch('/api/anniversary-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({ date }),
      });
      if (response.status === 403) resultState = 'release-locked';
      else if (!response.ok) throw new Error('verification unavailable');
      else {
        const result = await response.json();
        resultState = result.correct ? 'success' : 'incorrect';
      }
    } catch { resultState = 'error'; }

    const remaining = Math.max(0, 2000 - (Date.now() - startedAt));
    if (remaining) await new Promise((resolve) => window.setTimeout(resolve, remaining));

    if (resultState === 'success') setStatus('success');
    else {
      setStatus('idle');
      if (resultState === 'incorrect') setMessage('Nuh-uh. That\'s not it.');
      else if (resultState === 'release-locked') setMessage('The release has not been verified yet. Please try again when it is available.');
      else setMessage('I couldn?t check that just now. Please try again.');
    }
  };

  return <main className="anniversary-shell">
    <motion.section className="anniversary-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }}>
      <p className="anniversary-kicker">NOT SO FAST. QUICK CHECKPOINT!</p>
      <h1>When did we officially date?</h1>
      <p className="anniversary-prompt">Enter our anniversary to continue.</p>
      <form onSubmit={submit}>
        <label htmlFor="anniversary-date"></label>
        <input id="anniversary-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required disabled={status === 'checking' || status === 'success'} />
        <button className="anniversary-submit" type="submit" disabled={status === 'checking' || status === 'success' || !date}>
          {status === 'success' ? <>That's it!</> : status === 'checking' ? <><motion.span className="anniversary-loader" animate={{ rotate: 360 }} transition={{ duration: .9, repeat: Infinity, ease: 'linear' }}><Loader size={17} /></motion.span></> : <>SUBMIT</>}
        </button>
      </form>
      <div className="anniversary-feedback" aria-live="polite">
        {message && <p className="anniversary-error">{message}</p>}
        {status === 'success' && <motion.div className="anniversary-success" initial={{ scale: .7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 17 }}><Check size={23} /></motion.div>}
      </div>
      <a className="anniversary-back" href="/"><ArrowLeft size={15} /> BACK TO THE COVER</a>
    </motion.section>
  </main>;
}
