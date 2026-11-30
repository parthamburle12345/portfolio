import React from 'react';
import { EXPERIENCES } from '../data/portfolioData';
import { Tilt3DCard } from './Tilt3DCard';

export const ExperienceSection: React.FC = () => {
  return (
    <section id="experience" className="section experience-section">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">03 / Experience &amp; Education</span>
          <h2 className="section-title">Professional Journey</h2>
          <p className="section-subtitle">
            A timeline showcasing postgraduate AI research, industrial internships, and leadership training.
          </p>
        </div>

        <div className="timeline">
          {EXPERIENCES.map((exp) => (
            <div key={exp.role} className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-date">{exp.period}</div>

              <Tilt3DCard maxTilt={4} className="timeline-content glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <h3 className="job-role">{exp.role}</h3>
                    <h4 className="job-company">{exp.organization}</h4>
                  </div>
                  {exp.badge && (
                    <span className="experience-badge">
                      {exp.badge}
                    </span>
                  )}
                </div>

                <p className="job-location">
                  <i className="fa-solid fa-location-dot"></i> {exp.location}
                </p>

                <ul className="job-bullets">
                  {exp.points.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              </Tilt3DCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
