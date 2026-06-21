'use client';
import { useState } from 'react';
import styles from './ContextPanel.module.css';

export default function ContextPanel({ docs }) {
  const [open, setOpen] = useState(false);
  if (!docs || docs.length === 0) return null;

  return (
    <div className={styles.panel}>
      <button className={styles.toggle} onClick={() => setOpen(v => !v)}>
        <span className={styles.toggleIcon}>{open ? '▾' : '▸'}</span>
        <span>📚 {docs.length} legal source{docs.length > 1 ? 's' : ''} retrieved</span>
      </button>
      {open && (
        <div className={styles.docList}>
          {docs.map((doc, i) => {
            const score = typeof doc.score === 'number' ? doc.score : 0;
            const pct   = Math.round(score * 100);
            const src   = doc.source ? doc.source.split(/[\\/]/).pop() : 'Unknown source';
            return (
              <div key={i} className={styles.docCard}>
                <div className={styles.docHeader}>
                  <span className={styles.docIndex}>{i + 1}</span>
                  <span className={styles.docSource} title={doc.source}>{src}</span>
                  <span className={styles.docScore} title="Relevance score">
                    {pct}%
                  </span>
                </div>
                <div className={styles.scoreBar}>
                  <div className={styles.scoreBarFill} style={{ width: `${pct}%` }} />
                </div>
                {doc.text && (
                  <p className={styles.docText}>{doc.text.slice(0, 280)}{doc.text.length > 280 ? '…' : ''}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
