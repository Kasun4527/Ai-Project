'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
  { href: '/',             icon: '⊞',  label: 'Dashboard',         color: '#D4A843' },
  { href: '/chat',         icon: '💬',  label: 'AI Legal Chat',     color: '#3B82F6' },
  { href: '/compliance',   icon: '⚖️',  label: 'Compliance Auditor',color: '#22C55E' },
  { href: '/contracts',    icon: '📄',  label: 'Contracts',         color: '#8B5CF6' },
  { href: '/registration', icon: '🏢',  label: 'Registration',      color: '#2DD4BF' },
  { href: '/startup',      icon: '🚀',  label: 'Startup Validator', color: '#F59E0B' },
  { href: '/aoa',          icon: '📜',  label: 'AoA Generator',     color: '#EF4444' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [provider, setProvider] = useState('deepseek');

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoIcon}>⚖</div>
        {!collapsed && (
          <div className={styles.logoText}>
            <span className={styles.logoName}>LeXora</span>
            <span className={styles.logoSub}>AI</span>
          </div>
        )}
        <button
          className={styles.collapseBtn}
          onClick={() => setCollapsed(v => !v)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      <div className={styles.divider} />

      {/* Navigation */}
      <nav className={styles.nav}>
        {!collapsed && <span className={styles.navLabel}>Navigation</span>}
        {NAV_ITEMS.map(item => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${active ? styles.active : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <span className={styles.navIcon} style={active ? { filter: `drop-shadow(0 0 6px ${item.color})` } : {}}>
                {item.icon}
              </span>
              {!collapsed && (
                <span className={styles.navItemLabel}>{item.label}</span>
              )}
              {active && <span className={styles.activeDot} style={{ background: item.color }} />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom — LLM Provider Toggle */}
      <div className={styles.bottom}>
        <div className={styles.divider} />
        {!collapsed && <span className={styles.navLabel}>LLM Engine</span>}
        <div className={`${styles.providerToggle} ${collapsed ? styles.providerToggleCollapsed : ''}`}>
          <button
            className={`${styles.providerBtn} ${provider === 'deepseek' ? styles.providerActive : ''}`}
            onClick={() => setProvider('deepseek')}
            title="DeepSeek R1"
          >
            {collapsed ? 'DS' : '🧠 DeepSeek'}
          </button>
          <button
            className={`${styles.providerBtn} ${provider === 'groq' ? styles.providerActive : ''}`}
            onClick={() => setProvider('groq')}
            title="Groq LLaMA"
          >
            {collapsed ? 'GQ' : '⚡ Groq'}
          </button>
        </div>
        {!collapsed && (
          <p className={styles.providerHint}>
            {provider === 'deepseek' ? 'DeepSeek R1 · 14B params' : 'LLaMA 3.3 · 70B via Groq'}
          </p>
        )}
      </div>
    </aside>
  );
}
