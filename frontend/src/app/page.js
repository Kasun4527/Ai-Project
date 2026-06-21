import Link from 'next/link';
import FeatureCard from '@/components/FeatureCard';
import styles from './page.module.css';

const FEATURES = [
  {
    emoji: '💬',
    title: 'AI Legal Chat',
    description: 'General Q&A about any Sri Lankan legal or business topic — powered by multi-agent RAG.',
    href: '/chat',
    color: '#3B82F6',
    badge: 'General',
  },
  {
    emoji: '⚖️',
    title: 'Compliance Auditor',
    description: 'Detect labor law violations in HR policies, employee handbooks, and business practices.',
    href: '/compliance',
    color: '#22C55E',
    badge: 'Labour Law',
  },
  {
    emoji: '📄',
    title: 'Contract Generator',
    description: 'Draft NDAs, employment contracts, freelancer agreements, service contracts, and more.',
    href: '/contracts',
    color: '#8B5CF6',
    badge: 'Contracts',
  },
  {
    emoji: '🏢',
    title: 'Business Registration',
    description: 'Step-by-step guidance for registering sole proprietorships, partnerships, and PVT LTDs.',
    href: '/registration',
    color: '#2DD4BF',
    badge: 'Registration',
  },
  {
    emoji: '🚀',
    title: 'Startup Validator',
    description: 'Validate your startup idea against Sri Lankan legal requirements and identify compliance risks.',
    href: '/startup',
    color: '#F59E0B',
    badge: 'Startup',
  },
  {
    emoji: '📜',
    title: 'AoA Generator',
    description: 'Generate Articles of Association under Companies Act No. 7 of 2007 for Sri Lankan PVT LTDs.',
    href: '/aoa',
    color: '#EF4444',
    badge: 'AoA',
  },
];

const TECH_STACK = [
  { label: 'CrewAI', icon: '🤖' },
  { label: 'DeepSeek R1', icon: '🧠' },
  { label: 'Pinecone', icon: '🗄' },
  { label: 'RAG Pipeline', icon: '📡' },
  { label: 'Sri Lankan Law', icon: '⚖' },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>
          <span className={styles.heroBadgeIcon}>⚖</span>
          <span>Sri Lankan Business Legal Intelligence</span>
        </div>

        <h1 className={styles.heroTitle}>
          Your Personal
          <br />
          <span className="text-gradient-gold">Legal Care Companion</span>
        </h1>

        <p className={styles.heroSubtitle}>
          Multi-agent AI system for compliance audits, contract generation, business
          registration, startup validation, and Articles of Association — all grounded
          in real Sri Lankan legal documents.
        </p>

        <div className={styles.heroCTA}>
          <Link href="/chat" className="btn-primary">
            <span>💬</span> Start Chatting
          </Link>
          <Link href="/compliance" className="btn-secondary">
            <span>⚖️</span> Run Compliance Check
          </Link>
        </div>

        {/* Tech badges */}
        <div className={styles.techStack}>
          {TECH_STACK.map(t => (
            <span key={t.label} className={styles.techBadge}>
              {t.icon} {t.label}
            </span>
          ))}
        </div>
      </section>

      {/* Feature Grid */}
      <section className={styles.features}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>What can LeXora AI do?</h2>
          <p className={styles.sectionSubtitle}>
            Six specialized AI agents, each an expert in their legal domain
          </p>
        </div>
        <div className={styles.grid}>
          {FEATURES.map(f => (
            <FeatureCard key={f.href} {...f} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className={styles.howItWorks}>
        <h2 className={styles.sectionTitle}>How it works</h2>
        <div className={styles.pipeline}>
          {[
            { step: '1', label: 'Your Query', icon: '💬', desc: 'Ask your legal question in plain language' },
            { step: '2', label: 'Intent Classification', icon: '🎯', desc: 'AI routes to the right specialist agent' },
            { step: '3', label: 'RAG Retrieval', icon: '📡', desc: 'Fetches from Sri Lankan legal document database' },
            { step: '4', label: 'Multi-Agent Processing', icon: '🤖', desc: 'Specialist + Critic agent verify the answer' },
            { step: '5', label: 'Legal Response', icon: '⚖️', desc: 'Accurate, cited, and compliance-checked output' },
          ].map((s, i, arr) => (
            <div key={s.step} className={styles.pipelineItem}>
              <div className={styles.pipelineIcon}>{s.icon}</div>
              <div className={styles.pipelineText}>
                <span className={styles.pipelineStep}>Step {s.step}</span>
                <span className={styles.pipelineLabel}>{s.label}</span>
                <span className={styles.pipelineDesc}>{s.desc}</span>
              </div>
              {i < arr.length - 1 && <span className={styles.pipelineArrow}>→</span>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
