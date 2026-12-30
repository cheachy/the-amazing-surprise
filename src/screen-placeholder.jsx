import { ArrowLeft, ArrowRight } from 'lucide-react';

export function ScreenPlaceholder({ title, message, previous, next }) {
  return <main className="screen-placeholder-shell">
    <section className="screen-placeholder-panel">
      <span className="story-kicker">THE AMAZING SURPRISE</span>
      <h1>{title}</h1>
      <p>{message}</p>
      <nav className="screen-placeholder-nav" aria-label="Screen navigation">
        {previous && <a href={previous.href}><ArrowLeft size={16} aria-hidden="true" />{previous.label}</a>}
        {next && <a href={next.href}>{next.label}<ArrowRight size={16} aria-hidden="true" /></a>}
      </nav>
    </section>
  </main>;
}
