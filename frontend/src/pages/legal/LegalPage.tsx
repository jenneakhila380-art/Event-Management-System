import React from 'react';
import { LEGAL_DRAFT } from '../../config/legal';

interface LegalPageProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export const LegalPage: React.FC<LegalPageProps> = ({ title, lastUpdated, children }) => (
  <div style={{ maxWidth: 820, margin: '0 auto', padding: '40px 16px 64px', lineHeight: 1.65 }}>
    <h1 style={{ fontSize: 30, fontWeight: 800, marginBottom: 6 }}>{title}</h1>
    <p style={{ opacity: 0.7, fontSize: 14, marginBottom: 16 }}>Last updated: {lastUpdated}</p>
    {LEGAL_DRAFT && (
    <div
      role="note"
      style={{
        border: '1px solid rgba(234,179,8,0.5)',
        background: 'rgba(234,179,8,0.1)',
        borderRadius: 10,
        padding: '10px 14px',
        fontSize: 14,
        marginBottom: 28,
      }}
    >
      This is a draft for the Eventify platform. Have a qualified lawyer review it and replace the bracketed
      placeholders before launch.
    </div>
    )}
    <div className="legal-content">{children}</div>
  </div>
);

export const LegalSection: React.FC<{ heading: string; children: React.ReactNode }> = ({ heading, children }) => (
  <section style={{ marginBottom: 26 }}>
    <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{heading}</h2>
    {children}
  </section>
);
