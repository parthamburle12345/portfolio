import React, { useState } from 'react';

interface Skill {
  name: string;
  icon: string;
  category: 'ai' | 'vision' | 'languages' | 'backend' | 'tools';
  gfgUrl: string;
}

export const SkillsSection: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const skills: Skill[] = [
    {
      name: 'CrewAI Multi-Agent',
      icon: 'fa-solid fa-robot',
      category: 'ai',
      gfgUrl: 'https://www.geeksforgeeks.org/what-is-crewai/',
    },
    {
      name: 'LangGraph',
      icon: 'fa-solid fa-diagram-project',
      category: 'ai',
      gfgUrl: 'https://www.geeksforgeeks.org/what-is-langgraph/',
    },
    {
      name: 'PyTorch',
      icon: 'fa-solid fa-fire',
      category: 'ai',
      gfgUrl: 'https://www.geeksforgeeks.org/pytorch-tutorial/',
    },
    {
      name: 'ElevenLabs API',
      icon: 'fa-solid fa-wave-square',
      category: 'ai',
      gfgUrl: 'https://www.geeksforgeeks.org/introduction-to-elevenlabs/',
    },
    {
      name: 'Prompt Engineering',
      icon: 'fa-solid fa-wand-magic-sparkles',
      category: 'ai',
      gfgUrl: 'https://www.geeksforgeeks.org/prompt-engineering/',
    },
    {
      name: 'LangChain & LLMs',
      icon: 'fa-solid fa-link',
      category: 'ai',
      gfgUrl: 'https://www.geeksforgeeks.org/langchain-tutorial/',
    },
    {
      name: 'Scikit-Learn',
      icon: 'fa-solid fa-chart-line',
      category: 'ai',
      gfgUrl: 'https://www.geeksforgeeks.org/scikit-learn-tutorial/',
    },

    {
      name: 'SigLIP Foundation Model',
      icon: 'fa-solid fa-eye',
      category: 'vision',
      gfgUrl: 'https://www.geeksforgeeks.org/clip-contrastive-language-image-pretraining/',
    },
    {
      name: 'Vision Transformers (ViT)',
      icon: 'fa-solid fa-braille',
      category: 'vision',
      gfgUrl: 'https://www.geeksforgeeks.org/vision-transformer-in-computer-vision/',
    },
    {
      name: 'Hyperspectral (HSI)',
      icon: 'fa-solid fa-satellite',
      category: 'vision',
      gfgUrl: 'https://www.geeksforgeeks.org/what-is-hyperspectral-imaging-where-it-is-used/',
    },
    {
      name: 'OpenAI CLIP',
      icon: 'fa-solid fa-images',
      category: 'vision',
      gfgUrl: 'https://www.geeksforgeeks.org/clip-contrastive-language-image-pretraining/',
    },
    {
      name: 'Semantic Segmentation',
      icon: 'fa-solid fa-draw-polygon',
      category: 'vision',
      gfgUrl: 'https://www.geeksforgeeks.org/what-is-semantic-segmentation/',
    },
    {
      name: 'Few-Shot Learning',
      icon: 'fa-solid fa-bullseye',
      category: 'vision',
      gfgUrl: 'https://www.geeksforgeeks.org/few-shot-learning/',
    },

    {
      name: 'Python 3',
      icon: 'fa-brands fa-python',
      category: 'languages',
      gfgUrl: 'https://www.geeksforgeeks.org/python-programming-language/',
    },
    {
      name: 'TypeScript',
      icon: 'fa-brands fa-js',
      category: 'languages',
      gfgUrl: 'https://www.geeksforgeeks.org/typescript/typescript-tutorial/',
    },
    {
      name: 'Java',
      icon: 'fa-brands fa-java',
      category: 'languages',
      gfgUrl: 'https://www.geeksforgeeks.org/java/',
    },
    {
      name: 'C / C++',
      icon: 'fa-solid fa-code',
      category: 'languages',
      gfgUrl: 'https://www.geeksforgeeks.org/c-plus-plus/',
    },
    {
      name: 'SQL',
      icon: 'fa-solid fa-database',
      category: 'languages',
      gfgUrl: 'https://www.geeksforgeeks.org/sql-tutorial/',
    },

    {
      name: 'FastAPI',
      icon: 'fa-solid fa-bolt',
      category: 'backend',
      gfgUrl: 'https://www.geeksforgeeks.org/fastapi-tutorial/',
    },
    {
      name: 'Django',
      icon: 'fa-solid fa-cube',
      category: 'backend',
      gfgUrl: 'https://www.geeksforgeeks.org/django-basics/',
    },
    {
      name: 'PostgreSQL & Redis',
      icon: 'fa-solid fa-database',
      category: 'backend',
      gfgUrl: 'https://www.geeksforgeeks.org/postgresql-tutorial/',
    },

    {
      name: 'Three.js & WebGL',
      icon: 'fa-solid fa-cube',
      category: 'tools',
      gfgUrl: 'https://www.geeksforgeeks.org/three-js-javascript-3d-library/',
    },
    {
      name: 'Git & GitHub',
      icon: 'fa-brands fa-github',
      category: 'tools',
      gfgUrl: 'https://www.geeksforgeeks.org/ultimate-guide-to-git-and-github/',
    },
    {
      name: 'Google Colab Pro',
      icon: 'fa-solid fa-laptop-code',
      category: 'tools',
      gfgUrl: 'https://www.geeksforgeeks.org/google-colab/',
    },
    {
      name: 'Tkinter GUI',
      icon: 'fa-solid fa-window-maximize',
      category: 'tools',
      gfgUrl: 'https://www.geeksforgeeks.org/python-tkinter-tutorial/',
    },
  ];

  const filterButtons = [
    { id: 'all', label: 'All' },
    { id: 'ai', label: 'AI & Deep Learning' },
    { id: 'vision', label: 'Vision & Remote Sensing' },
    { id: 'languages', label: 'Languages' },
    { id: 'backend', label: 'Backend & APIs' },
    { id: 'tools', label: 'Tools & Environments' },
  ];

  const filteredSkills =
    activeFilter === 'all' ? skills : skills.filter((s) => s.category === activeFilter);

  return (
    <section id="skills" className="section skills-section">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">02 / Technical Landscape</span>
          <h2 className="section-title">Technical Expertise</h2>
          <p className="section-subtitle">
            Filter by domain or click any concept to read its guide on GeeksforGeeks.
          </p>
        </div>

        <div className="filter-buttons">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              className={`filter-btn ${activeFilter === btn.id ? 'active' : ''}`}
              onClick={() => setActiveFilter(btn.id)}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="skills-grid">
          {filteredSkills.map((skill) => (
            <a
              key={skill.name}
              href={skill.gfgUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="skill-item glass-card skill-3d-tile"
              data-category={skill.category}
              title={`Read ${skill.name} guide on GeeksforGeeks`}
              aria-label={`Learn about ${skill.name} on GeeksforGeeks`}
            >
              <span className="skill-icon">
                <i className={skill.icon}></i>
              </span>
              <span className="skill-name">{skill.name}</span>
              <i className="fa-solid fa-arrow-up-right-from-square skill-ext-icon" aria-hidden="true"></i>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
