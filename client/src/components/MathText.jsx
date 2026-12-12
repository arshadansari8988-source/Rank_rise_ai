import katex from 'katex';
import 'katex/dist/katex.min.css';

const MATH_REGEX = /(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g;

const MathText = ({ text, className = '' }) => {
  if (text === null || text === undefined) return null;
  const str = String(text);
  const parts = str.split(MATH_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        let math = null;
        let displayMode = false;

        if (part.startsWith('\\[') && part.endsWith('\\]')) {
          math = part.slice(2, -2);
          displayMode = true;
        } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
          math = part.slice(2, -2);
        } else if (part.startsWith('$$') && part.endsWith('$$')) {
          math = part.slice(2, -2);
          displayMode = true;
        } else if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          math = part.slice(1, -1);
        }

        if (math !== null) {
          try {
            const html = katex.renderToString(math, {
              throwOnError: false,
              displayMode,
            });
            return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
          } catch {
            return <span key={idx}>{part}</span>;
          }
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
};

export default MathText;
