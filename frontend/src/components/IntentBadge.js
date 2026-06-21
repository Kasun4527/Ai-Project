import styles from './IntentBadge.module.css';

const INTENT_CONFIG = {
  compliance:   { emoji: '⚖️', label: 'Compliance',   color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
  contract:     { emoji: '📄', label: 'Contract',      color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
  registration: { emoji: '🏢', label: 'Registration',  color: '#2DD4BF', bg: 'rgba(45,212,191,0.12)' },
  startup:      { emoji: '🚀', label: 'Startup',       color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  aoa:          { emoji: '📜', label: 'AoA',           color: '#EF4444', bg: 'rgba(239,68,68,0.12)' },
  unknown:      { emoji: '💬', label: 'General',       color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
};

export default function IntentBadge({ intent }) {
  const cfg = INTENT_CONFIG[intent?.toLowerCase()] || INTENT_CONFIG.unknown;
  return (
    <span
      className={styles.badge}
      style={{ color: cfg.color, background: cfg.bg, borderColor: `${cfg.color}30` }}
      title={`Intent detected: ${cfg.label}`}
    >
      <span>{cfg.emoji}</span>
      <span>{cfg.label}</span>
    </span>
  );
}
