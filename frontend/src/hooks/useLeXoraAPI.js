'use client';
import { useState, useCallback } from 'react';
import { askLeXora } from '@/lib/api';

/**
 * Custom hook managing the LeXora-AI conversation state and API calls.
 * Exposes: messages, isLoading, error, provider, sendMessage, clearMessages, setProvider
 */
export function useLeXoraAPI() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [provider, setProvider] = useState('deepseek');

  const sendMessage = useCallback(async (query) => {
    if (!query.trim() || isLoading) return;

    // Add user message immediately
    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: query.trim(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    try {
      const data = await askLeXora(query.trim(), provider);
      const aiMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.response || 'No response received.',
        intent: data.intent || 'unknown',
        contextDocs: data.context_used || [],
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setError(err.message || 'Failed to reach LeXora-AI backend.');
      const errMsg = {
        id: Date.now() + 1,
        role: 'error',
        content: `❌ ${err.message || 'Failed to connect to the backend. Make sure the FastAPI server is running on port 8000.'}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, provider]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    provider,
    setProvider,
    sendMessage,
    clearMessages,
  };
}
