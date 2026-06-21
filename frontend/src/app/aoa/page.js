'use client';
import { useState } from 'react';
import { useLeXoraAPI } from '@/hooks/useLeXoraAPI';
import ResponseRenderer from '@/components/ResponseRenderer';
import ContextPanel from '@/components/ContextPanel';
import LoadingAnimation from '@/components/LoadingAnimation';
import styles from '../compliance/page.module.css';

export default function AoAPage() {
  const [companyName, setCompanyName] = useState('');
  const [shareholders, setShareholders] = useState('');
  const [capital, setCapital] = useState('');
  const [directors, setDirectors] = useState('');
  const { isLoading, sendMessage, messages } = useLeXoraAPI();
  const latestAI = [...messages].reverse().find(m => m.role === 'assistant');

  const handleGenerate = () => {
    if (!companyName.trim() || isLoading) return;
    const query = `Generate Articles of Association (AoA) for a Sri Lankan Private Limited Company under Companies Act No. 7 of 2007 with the following details:
Company Name: ${companyName}
${shareholders ? `Shareholders & Ownership: ${shareholders}` : ''}
${capital ? `Share Capital: ${capital}` : ''}
${directors ? `Directors: ${directors}` : ''}`;
    sendMessage(query);
  };

  const handleDownload = () => {
    if (!latestAI) return;
    const blob = new Blob([latestAI.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lexora-aoa-${companyName.replace(/\s+/g, '-').toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.iconWrap}>📜</div>
        <div>
          <h1 className={styles.title}>AoA Generator</h1>
          <p className={styles.subtitle}>Generate Articles of Association under Sri Lanka Companies Act No. 7 of 2007</p>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.inputPanel}>
          <label className={styles.label}>Company Name *</label>
          <input
            type="text"
            className="input-field"
            value={companyName}
            onChange={e => setCompanyName(e.target.value)}
            placeholder="e.g. TechForce Lanka (Private) Limited"
            disabled={isLoading}
          />

          <label className={styles.label}>Shareholders & Ownership (%)</label>
          <textarea
            className={`input-field ${styles.textarea}`}
            value={shareholders}
            onChange={e => setShareholders(e.target.value)}
            placeholder="e.g. Amal Perera — 60%, Kasun Silva — 40%"
            rows={3}
            disabled={isLoading}
          />

          <label className={styles.label}>Share Capital (LKR)</label>
          <input
            type="text"
            className="input-field"
            value={capital}
            onChange={e => setCapital(e.target.value)}
            placeholder="e.g. LKR 1,000,000 divided into 1,000 shares"
            disabled={isLoading}
          />

          <label className={styles.label}>Director(s)</label>
          <textarea
            className={`input-field ${styles.textarea}`}
            value={directors}
            onChange={e => setDirectors(e.target.value)}
            placeholder="e.g. Amal Perera (Managing Director), Kasun Silva (Director)"
            rows={3}
            disabled={isLoading}
          />

          <button
            className="btn-primary"
            onClick={handleGenerate}
            disabled={!companyName.trim() || isLoading}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isLoading ? '⏳ Generating AoA...' : '📜 Generate Articles of Association'}
          </button>
        </div>

        <div className={styles.resultPanel}>
          {isLoading && <div className={styles.loadingWrap}><LoadingAnimation /></div>}
          {!isLoading && latestAI && (
            <div className={styles.result}>
              <div className={styles.resultHeader}>
                <span className={styles.resultTitle}>📜 Articles of Association</span>
                <button className={styles.downloadBtn} onClick={handleDownload}>↓ Download</button>
              </div>
              <ResponseRenderer content={latestAI.content} />
              <ContextPanel docs={latestAI.contextDocs} />
            </div>
          )}
          {!isLoading && !latestAI && (
            <div className={styles.emptyResult}>
              <span className={styles.emptyIcon}>📜</span>
              <p>Fill in the company details and generate your AoA.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
