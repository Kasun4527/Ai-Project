'use client';
import { useState, useCallback } from 'react';
import { useLeXoraAPI } from '@/hooks/useLeXoraAPI';
import ResponseRenderer from '@/components/ResponseRenderer';
import ContextPanel from '@/components/ContextPanel';
import LoadingAnimation from '@/components/LoadingAnimation';
import styles from '../compliance/page.module.css';

const CONTRACT_TYPES = [
  { id: 'nda',         label: 'Non-Disclosure Agreement (NDA)',    emoji: '🔒' },
  { id: 'employment',  label: 'Employment Contract',               emoji: '👔' },
  { id: 'freelancer',  label: 'Freelancer Agreement',              emoji: '💻' },
  { id: 'partnership', label: 'Partnership Agreement',             emoji: '🤝' },
  { id: 'service',     label: 'Service Agreement',                 emoji: '⚙️' },
];

export default function ContractsPage() {
  const [tab, setTab]           = useState('generate');
  const [contractType, setContractType] = useState('');
  const [details, setDetails]   = useState('');
  const [analyzeText, setAnalyzeText] = useState('');
  const { isLoading, sendMessage, messages } = useLeXoraAPI();

  const latestAI = [...messages].reverse().find(m => m.role === 'assistant');

  const handleGenerate = useCallback(() => {
    if (!contractType || isLoading) return;
    const typeName = CONTRACT_TYPES.find(c => c.id === contractType)?.label || contractType;
    const query = `Generate a complete legally structured ${typeName} for use in Sri Lanka.${details ? ` Details: ${details}` : ''}`;
    sendMessage(query);
  }, [contractType, details, isLoading, sendMessage]);

  const handleAnalyze = useCallback(() => {
    if (!analyzeText.trim() || isLoading) return;
    const query = `Analyze this contract for legal risks, missing clauses, and compliance issues:\n\n${analyzeText.trim()}`;
    sendMessage(query);
  }, [analyzeText, isLoading, sendMessage]);

  const handleDownload = () => {
    if (!latestAI) return;
    const blob = new Blob([latestAI.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lexora-contract-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.iconWrap}>📄</div>
        <div>
          <h1 className={styles.title}>Contract Generator & Analyzer</h1>
          <p className={styles.subtitle}>Draft legal contracts or analyze existing ones for risks</p>
        </div>
      </div>

      <div className={styles.layout}>
        {/* Input Panel */}
        <div className={styles.inputPanel}>
          {/* Tabs */}
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${tab === 'generate' ? styles.tabActive : ''}`} onClick={() => setTab('generate')}>
              ✍️ Generate
            </button>
            <button className={`${styles.tab} ${tab === 'analyze' ? styles.tabActive : ''}`} onClick={() => setTab('analyze')}>
              🔍 Analyze
            </button>
          </div>

          {tab === 'generate' ? (
            <>
              <label className={styles.label}>Contract Type</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {CONTRACT_TYPES.map(c => (
                  <button
                    key={c.id}
                    className={styles.exampleBtn}
                    style={contractType === c.id ? { borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)', background: 'var(--accent-gold-dim)' } : {}}
                    onClick={() => setContractType(c.id)}
                  >
                    {c.emoji} {c.label}
                  </button>
                ))}
              </div>
              <label className={styles.label}>Additional Details (optional)</label>
              <textarea
                className={`input-field ${styles.textarea}`}
                value={details}
                onChange={e => setDetails(e.target.value)}
                placeholder="e.g. Parties: ABC Ltd and John Doe, 6-month term, LKR 150,000/month..."
                rows={4}
                disabled={isLoading}
              />
              <button
                className="btn-primary"
                onClick={handleGenerate}
                disabled={!contractType || isLoading}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {isLoading ? '⏳ Generating...' : '📄 Generate Contract'}
              </button>
            </>
          ) : (
            <>
              <label className={styles.label}>Paste Contract Text</label>
              <textarea
                className={`input-field ${styles.textarea}`}
                value={analyzeText}
                onChange={e => setAnalyzeText(e.target.value)}
                placeholder="Paste the full text of the contract you want to analyze..."
                rows={10}
                disabled={isLoading}
                style={{ minHeight: 220 }}
              />
              <button
                className="btn-primary"
                onClick={handleAnalyze}
                disabled={!analyzeText.trim() || isLoading}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {isLoading ? '⏳ Analyzing...' : '🔍 Analyze Contract'}
              </button>
            </>
          )}
        </div>

        {/* Result */}
        <div className={styles.resultPanel}>
          {isLoading && <div className={styles.loadingWrap}><LoadingAnimation /></div>}
          {!isLoading && latestAI && (
            <div className={styles.result}>
              <div className={styles.resultHeader}>
                <span className={styles.resultTitle}>
                  {tab === 'generate' ? '📄 Generated Contract' : '🔍 Contract Analysis'}
                </span>
                <button className={styles.downloadBtn} onClick={handleDownload}>
                  ↓ Download
                </button>
              </div>
              <ResponseRenderer content={latestAI.content} />
              <ContextPanel docs={latestAI.contextDocs} />
            </div>
          )}
          {!isLoading && !latestAI && (
            <div className={styles.emptyResult}>
              <span className={styles.emptyIcon}>📄</span>
              <p>Your contract will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
