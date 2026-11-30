import React, { useState, useEffect } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ theme, onToggleTheme }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const navLinks = [
    { label: '3D Lab', href: '#studio-lab' },
    { label: 'AI Focus', href: '#specialties' },
    { label: 'Skills', href: '#skills' },
    { label: 'Experience', href: '#experience' },
    { label: 'Projects', href: '#projects' },
    { label: 'Credentials', href: '#publications' },
  ];

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <a href="#about" className="nav-logo" aria-label="Parth Amburle Home">
            <span className="logo-mark" aria-hidden="true">◈</span>
            <span>
              Parth<span className="logo-dot">.ai</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} className="nav-link">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              aria-label="GitHub Profile"
              title="GitHub Profile (parthamburle12345)"
            >
              <i className="fa-brands fa-github"></i>
            </a>

            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              aria-label="LinkedIn Profile"
              title="LinkedIn Profile (Parth Amburle)"
            >
              <i className="fa-brands fa-linkedin"></i>
            </a>

            <button
              id="theme-toggle"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label="Toggle light/dark theme"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>

            <a href="#contact" className="nav-cta-btn">
              Get in Touch
            </a>

            <button
              className="mobile-nav-toggle icon-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open mobile menu"
              aria-expanded={drawerOpen}
            >
              <i className="fa-solid fa-bars"></i>
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <div
        className={`mobile-drawer ${drawerOpen ? 'open' : ''}`}
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <div className="nav-logo">
            <span className="logo-mark" aria-hidden="true">◈</span>
            <span>
              Parth<span className="logo-dot">.ai</span>
            </span>
          </div>
          <button
            className="mobile-nav-toggle icon-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close mobile menu"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <nav className="drawer-links" aria-label="Mobile Navigation">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="drawer-link"
              onClick={() => setDrawerOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            className="drawer-link"
            onClick={() => setDrawerOpen(false)}
          >
            Contact
          </a>
          <a
            href={PERSONAL_INFO.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="drawer-link"
            style={{ color: 'var(--primary)', fontWeight: 700 }}
            onClick={() => setDrawerOpen(false)}
          >
            <i className="fa-solid fa-file-pdf" style={{ marginRight: 8 }}></i>
            Download Resume
          </a>
        </nav>
      </div>
    </>
  );
};
