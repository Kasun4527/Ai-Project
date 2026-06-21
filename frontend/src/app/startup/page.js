'use client';
import { useState } from 'react';
import { useLeXoraAPI } from '@/hooks/useLeXoraAPI';
import ResponseRenderer from '@/components/ResponseRenderer';
import ContextPanel from '@/components/ContextPanel';
import LoadingAnimation from '@/components/LoadingAnimation';
import styles from '../compliance/page.module.css';

const EXAMPLE_IDEAS = [
  'Food delivery platform connecting home chefs with customers',
  'Online marketplace for Sri Lankan handicrafts',
  'FinTech app for micro-loans to rural farmers',
  'SaaS platform for school management systems',
  'Ride-hailing service for tuk-tuks in Colombo',
];

export default function StartupPage() {
  const [idea, setIdea] = useState('');
  const { isLoading, sendMessage, messages } = useLeXoraAPI();
  const latestAI = [...messages].reverse().find(m => m.role === 'assistant');

  const handleValidate = () => {
    if (!idea.trim() || isLoading) return;
    const query = `Validate this startup idea against Sri Lankan legal requirements and identify regulatory compliance needs:\n\n${idea.trim()}`;
    sendMessage(query);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.iconWrap}>🚀</div>
        <div>
          <h1 className={styles.title}>Startup Idea Validator</h1>
          <p className={styles.subtitle}>Check legal feasibility and regulatory requirements for your startup</p>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.inputPanel}>
          <label className={styles.label}>Describe Your Startup Idea</label>
          <textarea
            className={`input-field ${styles.textarea}`}
            value={idea}
            onChange={e => setIdea(e.target.value)}
            placeholder="Describe your startup idea in detail. Include the product/service, target market, business model, and any specific aspects you want validated..."
            rows={8}
            disabled={isLoading}
          />

          <div className={styles.examplesSection}>
            <span className={styles.examplesLabel}>Example Ideas:</span>
            <div className={styles.examples}>
              {EXAMPLE_IDEAS.map((ex, i) => (
                <button key={i} className={styles.exampleBtn} onClick={() => setIdea(ex)}>
                  🚀 {ex}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={handleValidate}
            disabled={!idea.trim() || isLoading}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isLoading ? '⏳ Validating...' : '🚀 Validate Startup Idea'}
          </button>
        </div>

        <div className={styles.resultPanel}>
          {isLoading && <div className={styles.loadingWrap}><LoadingAnimation /></div>}
          {!isLoading && latestAI && (
            <div className={styles.result}>
              <div className={styles.resultHeader}>
                <span className={styles.resultTitle}>📊 Legal Validation Report</span>
                <span className="badge" style={{ color: '#F59E0B', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  ⚡ Analyzed
                </span>
              </div>
              <ResponseRenderer content={latestAI.content} />
              <ContextPanel docs={latestAI.contextDocs} />
            </div>
          )}
          {!isLoading && !latestAI && (
            <div className={styles.emptyResult}>
              <span className={styles.emptyIcon}>🚀</span>
              <p>Your startup validation report will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
