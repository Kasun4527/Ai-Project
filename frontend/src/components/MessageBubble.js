'use client';
import { useState, useCallback } from 'react';
import IntentBadge from './IntentBadge';
import ResponseRenderer from './ResponseRenderer';
import ContextPanel from './ContextPanel';
import styles from './MessageBubble.module.css';

export default function MessageBubble({ message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isError = message.role === 'error';

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [message.content]);

  const ts = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  if (isUser) {
    return (
      <div className={`${styles.row} ${styles.rowUser} animate-fade-right`}>
        <div className={styles.bubbleUser}>
          <p className={styles.userText}>{message.content}</p>
          <span className={styles.timestamp}>{ts}</span>
        </div>
        <div className={styles.avatar}>
          <span>U</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={`${styles.row} ${styles.rowAI} animate-fade-left`}>
        <div className={styles.avatarAI}>⚠</div>
        <div className={`${styles.bubbleError}`}>
          <p className={styles.errorText}>{message.content}</p>
          <span className={styles.timestamp}>{ts}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.row} ${styles.rowAI} animate-fade-left`}>
      <div className={styles.avatarAI}>⚖</div>
      <div className={styles.bubbleAI}>
        {/* Header row */}
        <div className={styles.aiHeader}>
          <span className={styles.aiName}>LeXora AI</span>
          {message.intent && <IntentBadge intent={message.intent} />}
          <button
            className={styles.copyBtn}
            onClick={handleCopy}
            title="Copy response"
          >
            {copied ? '✓ Copied' : '⎘ Copy'}
          </button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          <ResponseRenderer content={message.content} />
        </div>

        {/* RAG context */}
        {message.contextDocs?.length > 0 && (
          <ContextPanel docs={message.contextDocs} />
        )}

        <span className={styles.timestamp}>{ts}</span>
      </div>
    </div>
  );
}
