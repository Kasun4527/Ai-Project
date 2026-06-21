import styles from './ResponseRenderer.module.css';

/**
 * Parses the raw LLM response text into structured, styled sections.
 * Handles emojis as section headers, bullet points, numbered lists, and plain text.
 */
export default function ResponseRenderer({ content }) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      elements.push(<div key={key++} className={styles.spacer} />);
      continue;
    }

    // Section headers (lines with leading emoji or markdown heading)
    if (/^#{1,3}\s/.test(trimmed)) {
      const text = trimmed.replace(/^#{1,3}\s/, '');
      elements.push(<h3 key={key++} className={styles.sectionHeader}>{text}</h3>);
      continue;
    }

    // Emoji-led section header (e.g. "✅ Verified Summary" "⚠ Risks")
    if (/^[✅⚠❌📚💡📄⚖🔴🟡🟢📌🚀🏢📜🔑🛡]/.test(trimmed) && trimmed.length < 80) {
      elements.push(<h4 key={key++} className={styles.emojiHeader}>{trimmed}</h4>);
      continue;
    }

    // Bullet points
    if (/^[-•*]\s/.test(trimmed)) {
      const text = trimmed.replace(/^[-•*]\s/, '');
      elements.push(
        <div key={key++} className={styles.bullet}>
          <span className={styles.bulletDot} />
          <span dangerouslySetInnerHTML={{ __html: formatInline(text) }} />
        </div>
      );
      continue;
    }

    // Numbered list
    if (/^\d+[.)]\s/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)[.)]\s(.*)$/);
      if (match) {
        elements.push(
          <div key={key++} className={styles.numbered}>
            <span className={styles.number}>{match[1]}</span>
            <span dangerouslySetInnerHTML={{ __html: formatInline(match[2]) }} />
          </div>
        );
        continue;
      }
    }

    // Horizontal rule
    if (/^-{3,}$/.test(trimmed)) {
      elements.push(<hr key={key++} className={styles.hr} />);
      continue;
    }

    // Plain paragraph
    elements.push(
      <p key={key++} className={styles.para} dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }} />
    );
  }

  return <div className={styles.renderer}>{elements}</div>;
}

/** Convert **bold** and `code` inline markup to HTML */
function formatInline(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,     '<em>$1</em>')
    .replace(/`(.*?)`/g,       '<code>$1</code>');
}
