import React from 'react';

interface LegalPageProps {
  title: string;
  children: React.ReactNode;
}

export const LegalPage: React.FC<LegalPageProps> = ({ title, children }) => (
  <div style={{ maxWidth: 820, margin: '0 auto', padding: '40px 16px 64px', lineHeight: 1.65 }}>
    <h1 style={{ fontSize: 30, fontWeight: 800, marginBottom: 6 }}>{title}</h1>
    <p style={{ opacity: 0.7, fontSize: 14, marginBottom: 28 }}>Last updated: 4 December 2026</p>
    <div className="legal-content">{children}</div>
  </div>
);

export const LegalSection: React.FC<{ heading: string; children: React.ReactNode }> = ({ heading, children }) => (
  <section style={{ marginBottom: 26 }}>
    <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{heading}</h2>
    {children}
  </section>
);
