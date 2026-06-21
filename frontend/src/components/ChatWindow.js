'use client';
import { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import LoadingAnimation from './LoadingAnimation';
import styles from './ChatWindow.module.css';

export default function ChatWindow({ messages, isLoading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className={styles.window}>
      {messages.length === 0 && !isLoading ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>⚖</div>
          <h3 className={styles.emptyTitle}>How can LeXora AI help you today?</h3>
          <p className={styles.emptySubtitle}>
            Ask about Sri Lankan legal compliance, contracts, business registration,
            startup validation, or Articles of Association.
          </p>
        </div>
      ) : (
        <div className={styles.messages}>
          {messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className={styles.loadingRow}>
              <LoadingAnimation />
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
