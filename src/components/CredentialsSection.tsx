import React from 'react';
import { CREDENTIALS } from '../data/portfolioData';
import { Tilt3DCard } from './Tilt3DCard';

export const CredentialsSection: React.FC = () => {
  return (
    <section id="publications" className="section publications-section">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">05 / Academic Rigor</span>
          <h2 className="section-title">Credentials &amp; Certifications</h2>
          <p className="section-subtitle">
            Formal certifications evaluated by premier Indian Institutes of Technology (IITs) and university milestones.
          </p>
        </div>

        <div className="publications-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          {CREDENTIALS.map((item) => (
            <Tilt3DCard key={item.title} className="pub-card glass-card hover-glow">
              <div className="pub-badge">
                <i className={item.badgeIcon}></i> {item.badgeText}
              </div>

              <h3 className="pub-title">{item.title}</h3>
              <p className="pub-text">{item.text}</p>

              <div className="pub-stats">
                {item.stats.map((s) => (
                  <div key={s.lbl} className="pub-stat-item">
                    <span className="stat-val">{s.val}</span>
                    <span className="stat-lbl">{s.lbl}</span>
                  </div>
                ))}
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </div>
    </section>
  );
};
