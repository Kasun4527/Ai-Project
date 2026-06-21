'use client';
import { useState } from 'react';
import { useLeXoraAPI } from '@/hooks/useLeXoraAPI';
import ResponseRenderer from '@/components/ResponseRenderer';
import ContextPanel from '@/components/ContextPanel';
import LoadingAnimation from '@/components/LoadingAnimation';
import styles from '../compliance/page.module.css';

const BUSINESS_TYPES = [
  { id: 'sole',         label: 'Sole Proprietorship', emoji: '👤' },
  { id: 'partnership',  label: 'Partnership',          emoji: '🤝' },
  { id: 'pvt',          label: 'Private Limited',      emoji: '🏢' },
  { id: 'startup',      label: 'Startup',              emoji: '🚀' },
];

export default function RegistrationPage() {
  const [bizType, setBizType] = useState('');
  const [bizName, setBizName] = useState('');
  const [industry, setIndustry] = useState('');
  const { isLoading, sendMessage, messages } = useLeXoraAPI();
  const latestAI = [...messages].reverse().find(m => m.role === 'assistant');

  const handleGuide = () => {
    if (!bizType || isLoading) return;
    const typeLabel = BUSINESS_TYPES.find(b => b.id === bizType)?.label || bizType;
    const query = `Provide a complete step-by-step business registration guide for a ${typeLabel} in Sri Lanka.${bizName ? ` Business name: ${bizName}.` : ''}${industry ? ` Industry: ${industry}.` : ''}`;
    sendMessage(query);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.iconWrap}>🏢</div>
        <div>
          <h1 className={styles.title}>Business Registration Guide</h1>
          <p className={styles.subtitle}>Step-by-step Sri Lankan business registration assistance</p>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.inputPanel}>
          <label className={styles.label}>Business Type</label>
          <div className={styles.typeGrid}>
            {BUSINESS_TYPES.map(b => (
              <button
                key={b.id}
                className={`${styles.typeCard} ${bizType === b.id ? styles.typeCardActive : ''}`}
                onClick={() => setBizType(b.id)}
              >
                <span className={styles.typeCardIcon}>{b.emoji}</span>
                <span className={styles.typeCardLabel}>{b.label}</span>
              </button>
            ))}
          </div>

          <label className={styles.label}>Business Name (optional)</label>
          <input
            type="text"
            className="input-field"
            value={bizName}
            onChange={e => setBizName(e.target.value)}
            placeholder="e.g. TechForce Lanka Pvt Ltd"
            disabled={isLoading}
          />

          <label className={styles.label}>Industry / Sector (optional)</label>
          <input
            type="text"
            className="input-field"
            value={industry}
            onChange={e => setIndustry(e.target.value)}
            placeholder="e.g. Technology, Food & Beverage, Healthcare"
            disabled={isLoading}
          />

          <button
            className="btn-primary"
            onClick={handleGuide}
            disabled={!bizType || isLoading}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isLoading ? '⏳ Generating Guide...' : '🏢 Get Registration Guide'}
          </button>
        </div>

        <div className={styles.resultPanel}>
          {isLoading && <div className={styles.loadingWrap}><LoadingAnimation /></div>}
          {!isLoading && latestAI && (
            <div className={styles.result}>
              <div className={styles.resultHeader}>
                <span className={styles.resultTitle}>📋 Registration Guide</span>
                <span className="badge" style={{ color: '#2DD4BF', background: 'rgba(45,212,191,0.1)', border: '1px solid rgba(45,212,191,0.2)' }}>
                  ✓ Verified
                </span>
              </div>
              <ResponseRenderer content={latestAI.content} />
              <ContextPanel docs={latestAI.contextDocs} />
            </div>
          )}
          {!isLoading && !latestAI && (
            <div className={styles.emptyResult}>
              <span className={styles.emptyIcon}>🏢</span>
              <p>Select a business type to get your registration guide.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
