'use client';
import { useState } from 'react';
import { useLeXoraAPI } from '@/hooks/useLeXoraAPI';
import ResponseRenderer from '@/components/ResponseRenderer';
import ContextPanel from '@/components/ContextPanel';
import LoadingAnimation from '@/components/LoadingAnimation';
import styles from './page.module.css';

const EXAMPLES = [
  'Employees work 12 hours daily with no overtime pay.',
  'No annual leave is provided to permanent employees.',
  'Maternity leave is only 30 days for female employees.',
  'Employees can be terminated with 24 hours notice.',
];

export default function CompliancePage() {
  const [input, setInput] = useState('');
  const [result, setResult]   = useState(null);
  const { isLoading, sendMessage, messages } = useLeXoraAPI();

  const handleAnalyze = async () => {
    if (!input.trim() || isLoading) return;
    const query = `Analyze this company policy for Sri Lankan legal compliance:\n\n${input.trim()}`;
    await sendMessage(query);
  };

  // Get latest AI message
  const latestAI = [...messages].reverse().find(m => m.role === 'assistant');

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.iconWrap}>⚖️</div>
        <div>
          <h1 className={styles.title}>Legal Compliance Auditor</h1>
          <p className={styles.subtitle}>Analyze company policies against Sri Lankan labour laws</p>
        </div>
      </div>

      <div className={styles.layout}>
        {/* Input Panel */}
        <div className={styles.inputPanel}>
          <label className={styles.label}>Company Policy or Practice</label>
          <textarea
            className={`input-field ${styles.textarea}`}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Paste your HR policy, working hours rule, leave policy, or any company practice here..."
            rows={8}
            disabled={isLoading}
          />

          <div className={styles.examplesSection}>
            <span className={styles.examplesLabel}>Quick examples:</span>
            <div className={styles.examples}>
              {EXAMPLES.map((ex, i) => (
                <button key={i} className={styles.exampleBtn} onClick={() => setInput(ex)}>
                  {ex}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn-primary"
            onClick={handleAnalyze}
            disabled={!input.trim() || isLoading}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isLoading ? '⏳ Analyzing...' : '⚖️ Analyze for Compliance'}
          </button>
        </div>

        {/* Result Panel */}
        <div className={styles.resultPanel}>
          {isLoading && (
            <div className={styles.loadingWrap}>
              <LoadingAnimation />
            </div>
          )}
          {!isLoading && latestAI && (
            <div className={styles.result}>
              <div className={styles.resultHeader}>
                <span className={styles.resultTitle}>📋 Compliance Report</span>
                <span className={`badge`} style={{ color: '#22C55E', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  ✓ Reviewed
                </span>
              </div>
              <ResponseRenderer content={latestAI.content} />
              <ContextPanel docs={latestAI.contextDocs} />
            </div>
          )}
          {!isLoading && !latestAI && (
            <div className={styles.emptyResult}>
              <span className={styles.emptyIcon}>⚖️</span>
              <p>Your compliance report will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
