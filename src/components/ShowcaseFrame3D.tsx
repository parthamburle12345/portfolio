import React, { Suspense, lazy, useState } from 'react';
import { PERSONAL_INFO, PROJECTS, Project, ProjectModelId } from '../data/portfolioData';

const ModelInspector3D = lazy(() =>
  import('../three/ModelInspector3D').then((m) => ({ default: m.ModelInspector3D }))
);

interface ShowcaseFrame3DProps {
  theme: 'dark' | 'light';
  onSelectProject: (project: Project) => void;
}

export const ShowcaseFrame3D: React.FC<ShowcaseFrame3DProps> = ({ theme, onSelectProject }) => {
  const [activeId, setActiveId] = useState<ProjectModelId>('siglip-lpformer');
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [imgError, setImgError] = useState(false);

  const activeProject = PROJECTS.find((p) => p.id === activeId) ?? PROJECTS[0];

  const shortLabels: Record<ProjectModelId, string> = {
    'siglip-lpformer': 'SigLIP-LPFormer',
    'ai-creative-director': 'AI Creative Director',
    'resume-builder-agent': 'AI Recruitment Agent',
    '3d-interactive-portfolio': '3D WebGL Portfolio',
    'pharmascheduler': 'PharmaScheduler',
    'systems-2048': '2048 Engine',
  };

  return (
    <div id="studio-lab" className="container showcase-frame-anchor">
      <div className="showcase-frame">
        <div className="showcase-topbar">
          <div className="showcase-brand">
            <span className="showcase-serif-title">Parth Amburle</span>
            <span className="showcase-status-dot" aria-hidden="true" />
            <span className="showcase-status-label">Interactive 3D Lab</span>
          </div>

          <div className="showcase-model-tabs" role="tablist" aria-label="Select 3D Architecture Model">
            {PROJECTS.map((project) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={activeId === project.id}
                onClick={() => setActiveId(project.id)}
                className={`showcase-tab ${activeId === project.id ? 'active' : ''}`}
              >
                {shortLabels[project.id]}
              </button>
            ))}
          </div>

          <div className="showcase-viewport-controls">
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={`viewport-btn ${autoRotate ? 'active' : ''}`}
              title={autoRotate ? 'Pause 3D auto-rotation' : 'Resume 3D auto-rotation'}
              aria-label="Toggle 3D rotation"
            >
              <i className={`fa-solid ${autoRotate ? 'fa-pause' : 'fa-play'}`}></i>
            </button>
            <button
              type="button"
              onClick={() => setWireframe((v) => !v)}
              className={`viewport-btn ${wireframe ? 'active' : ''}`}
              title="Toggle 3D wireframe mesh"
              aria-label="Toggle wireframe mesh"
            >
              <i className="fa-solid fa-cubes"></i>
            </button>
            <button
              type="button"
              onClick={() => setResetSignal((n) => n + 1)}
              className="viewport-btn"
              title="Reset 3D camera orientation"
              aria-label="Reset 3D orientation"
            >
              <i className="fa-solid fa-rotate-left"></i>
            </button>
          </div>
        </div>

        <div className="showcase-body">
          <div className="showcase-viewport-pane">
            <Suspense
              fallback={
                <div className="inspector-fallback">
                  <i className="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
                  <span>Initializing 3D Viewport...</span>
                </div>
              }
            >
              <ModelInspector3D
                modelId={activeId}
                wireframe={wireframe}
                autoRotate={autoRotate}
                resetSignal={resetSignal}
                theme={theme}
              />
            </Suspense>

            <div className="viewport-overlay-hint">
              <span>
                <i className="fa-solid fa-arrows-rotate"></i> Drag 360° to inspect{' '}
                <strong>{shortLabels[activeId]}</strong>
              </span>
              <span className="viewport-badge">{activeProject.categoryLabel}</span>
            </div>
          </div>

          <div className="showcase-details-pane">
            <div className="showcase-profile-row">
              <div className="showcase-avatar-wrap">
                {imgError ? (
                  <div className="showcase-monogram" aria-label={PERSONAL_INFO.name}>
                    PA
                  </div>
                ) : (
                  <img
                    src={PERSONAL_INFO.photoUrl}
                    alt={PERSONAL_INFO.name}
                    className="showcase-avatar-img"
                    onError={() => setImgError(true)}
                  />
                )}
              </div>
              <div>
                <div className="showcase-profile-kicker">Featured Architecture</div>
                <h2 className="showcase-project-title">{activeProject.title}</h2>
                <div className="showcase-metric">★ {activeProject.highlightMetric}</div>
              </div>
            </div>

            <p className="showcase-project-desc">{activeProject.architecture.overview}</p>

            <div className="showcase-tags">
              {activeProject.tags.slice(0, 5).map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>

            <div className="showcase-actions">
              <button
                type="button"
                onClick={() => onSelectProject(activeProject)}
                className="btn btn-primary"
              >
                <i className="fa-solid fa-microchip"></i>
                <span>Inspect Full Architecture</span>
              </button>
              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <i className="fa-solid fa-arrow-up-right-from-square"></i>
                  <span>Live Site</span>
                </a>
              )}
              <a
                href={activeProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <i className="fa-brands fa-github"></i>
                <span>Source Repo</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
