'use client';
import { useLeXoraAPI } from '@/hooks/useLeXoraAPI';
import ChatWindow from '@/components/ChatWindow';
import ChatInput from '@/components/ChatInput';
import styles from './page.module.css';

export default function ChatPage() {
  const { messages, isLoading, sendMessage, clearMessages } = useLeXoraAPI();

  return (
    <div className={styles.chatPage}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>
            <span className={styles.titleIcon}>💬</span>
            AI Legal Chat
          </h1>
          <p className={styles.subtitle}>Ask anything about Sri Lankan business law</p>
        </div>
        <div className={styles.statusDot} title="Backend connected" />
      </div>

      {/* Chat window */}
      <ChatWindow messages={messages} isLoading={isLoading} />

      {/* Input */}
      <ChatInput
        onSend={sendMessage}
        onClear={clearMessages}
        isLoading={isLoading}
        hasMessages={messages.length > 0}
      />
    </div>
  );
}
