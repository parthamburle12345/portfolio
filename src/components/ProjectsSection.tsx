import React, { useState } from 'react';
import { PROJECTS, Project } from '../data/portfolioData';
import { Tilt3DCard } from './Tilt3DCard';

interface ProjectsSectionProps {
  onSelectProject: (project: Project) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ onSelectProject }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'research' | 'systems'>('all');

  const researchProjects = PROJECTS.filter(
    (p) => p.category === 'vision' || p.category === 'ml'
  );
  const systemProjects = PROJECTS.filter(
    (p) => p.category === 'agentic' || p.category === 'systems'
  );

  const currentList =
    activeTab === 'all' ? PROJECTS : activeTab === 'research' ? researchProjects : systemProjects;

  return (
    <section id="projects" className="section projects-section">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">04 / Selected Systems</span>
          <h2 className="section-title">Projects Showcase</h2>
          <p className="section-subtitle">
            Toggle between foundational AI research benchmarks and autonomous agentic &amp; WebGL systems.
          </p>
        </div>

        <div className="tabs-wrapper">
          <div className="tab-buttons">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Builds ({PROJECTS.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'research' ? 'active' : ''}`}
              onClick={() => setActiveTab('research')}
            >
              Research &amp; SOTA Benchmarks ({researchProjects.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'systems' ? 'active' : ''}`}
              onClick={() => setActiveTab('systems')}
            >
              Agentic AI &amp; Systems ({systemProjects.length})
            </button>
          </div>
        </div>

        <div className="grid-projects" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
          {currentList.map((project) => (
            <Tilt3DCard key={project.id} className="project-card glass-card hover-glow">
              <div className="project-info">
                <span className="project-period">★ {project.highlightMetric}</span>

                <h3 className="project-name">{project.title}</h3>

                <p className="project-client">
                  <i className="fa-solid fa-code-branch" style={{ color: 'var(--primary)', marginRight: 6 }}></i>
                  {project.categoryLabel}
                </p>

                <p className="project-desc">{project.description}</p>

                <div className="project-tags">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1, padding: '8px 12px', fontSize: '0.8rem' }}
                  >
                    <i className="fa-solid fa-book-open"></i> Deep Dive
                  </button>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                      aria-label={`Open live deployment for ${project.title}`}
                      title="Open Live Site"
                    >
                      <i className="fa-solid fa-arrow-up-right-from-square"></i>
                    </a>
                  )}

                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                    aria-label={`View ${project.title} on GitHub`}
                    title="View Source on GitHub"
                  >
                    <i className="fa-brands fa-github"></i>
                  </a>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </div>
    </section>
  );
};
