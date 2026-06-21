import styles from './LoadingAnimation.module.css';

export default function LoadingAnimation() {
  return (
    <div className={styles.container}>
      <div className={styles.scalesWrapper}>
        <div className={styles.scales}>⚖</div>
      </div>
      <div className={styles.textBlock}>
        <span className={styles.text}>Analyzing your query</span>
        <span className={styles.dots}>
          <span />
          <span />
          <span />
        </span>
      </div>
      <p className={styles.subtext}>Multi-agent RAG pipeline running</p>
    </div>
  );
}
