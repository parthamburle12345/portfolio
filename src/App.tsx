import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero3D } from './components/Hero3D';
import { SpecialtiesSection } from './components/SpecialtiesSection';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CredentialsSection } from './components/CredentialsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { Toast } from './components/Toast';
import { Project } from './data/portfolioData';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('theme');
      const initialTheme = savedTheme === 'light' ? 'light' : 'dark';
      setTheme(initialTheme);
      document.documentElement.setAttribute('data-theme', initialTheme);
    } catch {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    try {
      localStorage.setItem('theme', newTheme);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  };

  const handleShowToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const handleCloseToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  return (
    <>
      {/* Ambient Background Gallery Glows */}
      <div className="glow-container" aria-hidden="true">
        <div className="glow-orb orb-1"></div>
        <div className="glow-orb orb-2"></div>
        <div className="glow-orb orb-3"></div>
      </div>

      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <main className="main-content">
        <Hero3D
          theme={theme}
          onSelectProject={(project) => setSelectedProject(project)}
        />
        <SpecialtiesSection />
        <SkillsSection />
        <ExperienceSection />
        <ProjectsSection onSelectProject={(project) => setSelectedProject(project)} />
        <CredentialsSection />
        <ContactSection onShowToast={handleShowToast} />
      </main>

      <Footer />

      <ProjectModal
        project={selectedProject}
        onClose={handleCloseModal}
      />

      <Toast
        message={toastMessage}
        onClose={handleCloseToast}
      />
    </>
  );
}

export default App;
