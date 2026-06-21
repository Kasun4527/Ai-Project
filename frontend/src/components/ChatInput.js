'use client';
import { useState, useRef, useCallback } from 'react';
import styles from './ChatInput.module.css';

const QUICK_SUGGESTIONS = [
  'Is it legal to make employees work 12 hours daily?',
  'Draft an NDA between two Sri Lankan companies',
  'How do I register a Private Limited Company?',
  'Validate a food delivery startup idea legally',
  'Generate Articles of Association for a tech startup',
];

export default function ChatInput({ onSend, isLoading, onClear, hasMessages }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [value, isLoading, onSend]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  const handleInput = (e) => {
    setValue(e.target.value);
    // Auto-resize
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 180) + 'px';
    }
  };

  return (
    <div className={styles.wrapper}>
      {/* Quick suggestions (only when no messages yet) */}
      {!hasMessages && (
        <div className={styles.suggestions}>
          {QUICK_SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              className={styles.suggestion}
              onClick={() => { onSend(s); }}
              disabled={isLoading}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input bar */}
      <div className={styles.inputBar}>
        <div className={styles.inputWrap}>
          <span className={styles.inputIcon}>⚖</span>
          <textarea
            ref={textareaRef}
            className={styles.textarea}
            value={value}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask a legal question... (Enter to send, Shift+Enter for newline)"
            rows={1}
            disabled={isLoading}
          />
        </div>
        <div className={styles.actions}>
          {hasMessages && (
            <button
              className={styles.clearBtn}
              onClick={onClear}
              disabled={isLoading}
              title="Clear conversation"
            >
              🗑
            </button>
          )}
          <button
            className={`${styles.sendBtn} ${(!value.trim() || isLoading) ? styles.sendBtnDisabled : ''}`}
            onClick={handleSend}
            disabled={!value.trim() || isLoading}
            title="Send (Enter)"
          >
            {isLoading ? (
              <span className={styles.spinner} />
            ) : (
              <span>↑</span>
            )}
          </button>
        </div>
      </div>
      <p className={styles.hint}>
        Powered by DeepSeek R1 · Multi-Agent RAG · Sri Lankan Legal Knowledge Base
      </p>
    </div>
  );
}
