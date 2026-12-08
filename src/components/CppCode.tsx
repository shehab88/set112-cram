import React from 'react';

interface CppCodeProps {
  code: string;
  activeLine?: number;
  showLineNumbers?: boolean;
}

const KEYWORDS = new Set([
  'if', 'else', 'switch', 'case', 'default', 'break', 'continue',
  'for', 'while', 'do', 'return', 'using', 'namespace', 'const',
  'sizeof', 'true', 'false',
]);

const TYPES = new Set([
  'int', 'float', 'double', 'char', 'bool', 'void', 'long', 'short',
  'unsigned', 'string', 'std',
]);

function highlightLine(line: string): React.ReactNode[] {
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const nodes: React.ReactNode[] = [];
  if (codePart.trimStart().startsWith('#')) {
    nodes.push(<span key="pre" className="tok-pre">{codePart}</span>);
  } else {
    const regex = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?f?\b)/g;
    let last = 0;
    let match: RegExpExecArray | null;
    let k = 0;
    while ((match = regex.exec(codePart)) !== null) {
      if (match.index > last) {
        nodes.push(codePart.slice(last, match.index));
      }
      const tok = match[0];
      if (tok.startsWith('"') || tok.startsWith("'")) {
        nodes.push(<span key={k++} className="tok-str">{tok}</span>);
      } else if (/^\d/.test(tok)) {
        nodes.push(<span key={k++} className="tok-num">{tok}</span>);
      } else if (KEYWORDS.has(tok)) {
        nodes.push(<span key={k++} className="tok-kw">{tok}</span>);
      } else if (TYPES.has(tok)) {
        nodes.push(<span key={k++} className="tok-type">{tok}</span>);
      } else if (tok === 'cout' || tok === 'cin' || tok === 'endl' || tok === 'getline' || tok === 'pow' || tok === 'sqrt' || tok === 'floor' || tok === 'ceil' || tok === 'fabs' || tok === 'abs') {
        nodes.push(<span key={k++} className="tok-fn">{tok}</span>);
      } else {
        nodes.push(tok);
      }
      last = regex.lastIndex;
    }
    if (last < codePart.length) {
      nodes.push(codePart.slice(last));
    }
  }

  if (commentPart) {
    nodes.push(<span key="cmt" className="tok-cmt">{commentPart}</span>);
  }
  return nodes;
}

export const CppCode: React.FC<CppCodeProps> = ({
  code,
  activeLine,
  showLineNumbers = true,
}) => {
  const lines = code.split('\n');
  return (
    <div className="code-block">
      {lines.map((line, i) => {
        const lineNum = i + 1;
        const isActive = activeLine === lineNum;
        return (
          <div key={i} className={`code-line${isActive ? ' active-line' : ''}`}>
            {showLineNumbers && <span className="line-num">{lineNum}</span>}
            <span className="code-text">{highlightLine(line)}</span>
          </div>
        );
      })}
    </div>
  );
};
