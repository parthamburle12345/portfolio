import React, { Suspense, lazy, useState } from 'react';
import { PERSONAL_INFO, Project } from '../data/portfolioData';
import type { StageFocus } from '../three/HeroCanvas3D';
import { ShowcaseFrame3D } from './ShowcaseFrame3D';

const HeroCanvas3D = lazy(() =>
  import('../three/HeroCanvas3D').then((m) => ({ default: m.HeroCanvas3D }))
);

interface Hero3DProps {
  theme: 'dark' | 'light';
  onSelectProject: (project: Project) => void;
}

export const Hero3D: React.FC<Hero3DProps> = ({ theme, onSelectProject }) => {
  const [stageFocus, setStageFocus] = useState<StageFocus>('overview');
  const [wireframeMode, setWireframeMode] = useState(false);

  const stageTabs: Array<{ id: StageFocus; label: string }> = [
    { id: 'overview', label: 'Studio Overview' },
    { id: 'vision', label: 'Spectral Cube' },
    { id: 'agentic', label: 'Agentic Core' },
    { id: 'systems', label: 'Spatial Grid' },
  ];

  return (
    <section id="about" className="hero-editorial-wrapper">
      {/* Full-Bleed 3D Gallery Stage */}
      <div className="hero-stage">
        <Suspense fallback={<div className="hero-webgl-fallback" aria-hidden="true" />}>
          <HeroCanvas3D
            theme={theme}
            stageFocus={stageFocus}
            wireframeMode={wireframeMode}
          />
        </Suspense>

        <div className="hero-fluted-grid" aria-hidden="true" />
        <div className="hero-stage-vignette" aria-hidden="true" />

        {/* Editorial Centered Headline Overlay (Squarespace Studio Composition) */}
        <div className="container hero-editorial-content">
          <p className="hero-serif-eyebrow">
            AI / ML Engineer &amp; Systems Builder
          </p>

          <h1 className="hero-editorial-title">
            Architecting autonomous
            <br />
            &amp; vision intelligence
          </h1>

          <p className="hero-editorial-sub">
            <strong>{PERSONAL_INFO.name}</strong> — Pursuing <strong>PG-DAI</strong> at{' '}
            <strong>C-DAC Bangalore</strong> alongside a <strong>B.E. in AI &amp; ML</strong> from{' '}
            <strong>SIES GST</strong>. Grounded in operational precision from the{' '}
            <strong>National Cadet Corps (NCC)</strong>.
          </p>

          <div className="hero-editorial-ctas">
            <a href="#studio-lab" className="btn-editorial-light">
              <span>Explore 3D Lab</span>
              <i className="fa-solid fa-arrow-down"></i>
            </a>
            <a href={PERSONAL_INFO.resumeUrl} className="btn-editorial-outline" download>
              <i className="fa-solid fa-file-pdf"></i>
              <span>Download PDF CV</span>
            </a>
          </div>

          <div className="hero-quick-meta">
            <a href={`mailto:${PERSONAL_INFO.email}`} className="meta-pill-link">
              <i className="fa-solid fa-envelope"></i>
              <span>{PERSONAL_INFO.email}</span>
            </a>
            <a href={`tel:${PERSONAL_INFO.phone}`} className="meta-pill-link">
              <i className="fa-solid fa-phone"></i>
              <span>{PERSONAL_INFO.phone}</span>
            </a>
            <span className="meta-hint">
              <i className="fa-solid fa-hand-pointer"></i> Drag background to orbit 3D stage
            </span>
          </div>

          {/* Floating Frosted Glass Stage Dock (Inspired by Squarespace pill bar) */}
          <div className="stage-dock-wrapper" role="toolbar" aria-label="3D Stage Camera Controls">
            <div className="stage-dock">
              {stageTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStageFocus(tab.id)}
                  className={`dock-pill ${stageFocus === tab.id ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setWireframeMode((prev) => !prev)}
                className={`dock-pill dock-pill-toggle ${wireframeMode ? 'active' : ''}`}
                aria-pressed={wireframeMode}
                title="Toggle 3D Wireframe X-Ray Mode"
              >
                <i className="fa-solid fa-border-all"></i> Wireframe
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rising Elevated Showcase Window overlapping Hero Stage */}
      <ShowcaseFrame3D theme={theme} onSelectProject={onSelectProject} />
    </section>
  );
};
