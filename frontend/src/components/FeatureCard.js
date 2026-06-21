import Link from 'next/link';
import styles from './FeatureCard.module.css';

export default function FeatureCard({ emoji, title, description, href, color, badge }) {
  return (
    <Link href={href} className={styles.card} style={{ '--card-color': color }}>
      <div className={styles.iconWrap}>
        <span className={styles.icon}>{emoji}</span>
      </div>
      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{title}</h3>
          {badge && <span className={styles.badge}>{badge}</span>}
        </div>
        <p className={styles.description}>{description}</p>
      </div>
      <span className={styles.arrow}>→</span>
    </Link>
  );
}
