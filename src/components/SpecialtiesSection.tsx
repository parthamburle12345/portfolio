import React from 'react';
import { Tilt3DCard } from './Tilt3DCard';

export const SpecialtiesSection: React.FC = () => {
  const specialties = [
    {
      index: '01',
      icon: 'fa-solid fa-microchip',
      iconColor: 'color-pink',
      title: 'Agentic AI & Multi-Agent Frameworks',
      description:
        'Designing autonomous agentic pipelines with CrewAI, LangChain, and structured LLM tool orchestration. Built the AI Creative Director ad studio that produces finished broadcast audio ads in under 3 minutes.',
    },
    {
      index: '02',
      icon: 'fa-solid fa-satellite',
      iconColor: 'color-pink',
      title: 'Hyperspectral Remote Sensing (HSI)',
      description:
        'Novel Vision-Language deep learning pipeline (SigLIP-LPFormer) with 311 engineered spectral channels beating SOTA MambaHSI on Pavia University dataset under extreme 30-shot scarcity.',
    },
    {
      index: '03',
      icon: 'fa-solid fa-gears',
      iconColor: 'color-yellow',
      title: 'Industrial Optimization & ML Pipelines',
      description:
        'Algorithmic constraint satisfaction scheduling in PharmaScheduler, optimizing pharmaceutical batch manufacturing bottlenecks, recipe bill-of-materials, and machinery resources.',
    },
  ];

  return (
    <section id="specialties" className="section specialties-section">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">01 / Core Capabilities</span>
          <h2 className="section-title">AI &amp; Engineering Focus</h2>
          <p className="section-subtitle">
            Bridging foundational deep learning research with production-grade agentic architectures.
          </p>
        </div>

        <div className="grid-cards">
          {specialties.map((item) => (
            <Tilt3DCard key={item.title} className="feature-card glass-card hover-glow">
              <div className="feature-card-top">
                <div className={`feature-icon ${item.iconColor}`}>
                  <i className={item.icon}></i>
                </div>
                <span className="card-editorial-index">{item.index}</span>
              </div>
              <h3 className="feature-title">{item.title}</h3>
              <p className="feature-description">{item.description}</p>
            </Tilt3DCard>
          ))}
        </div>
      </div>
    </section>
  );
};
