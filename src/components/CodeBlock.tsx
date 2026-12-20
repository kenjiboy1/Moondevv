import { useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { CodeFile } from '../types/moondev';

const LUA_KEYWORDS = new Set([
  'local',
  'function',
  'end',
  'if',
  'then',
  'else',
  'elseif',
  'return',
  'not',
  'and',
  'or',
  'true',
  'false',
  'nil',
  'for',
  'in',
  'do',
]);

const SQL_KEYWORDS = new Set([
  'ALTER',
  'TABLE',
  'ADD',
  'COLUMN',
  'IF',
  'NOT',
  'EXISTS',
  'DEFAULT',
  'NULL',
  'CREATE',
  'INDEX',
  'ON',
  'UPDATE',
  'SET',
  'WHERE',
  'AND',
  'SELECT',
  'FROM',
  'LIMIT',
  'DESC',
  'ANALYZE',
  'VARCHAR',
  'TINYINT',
  'INT',
  'FLOAT',
]);

function highlightLine(line: string, language: CodeFile['language'], lineIdx: number): ReactNode {
  if (language === 'cfg') {
    if (line.trim().startsWith('#')) {
      return <span className="tok-cmt">{line}</span>;
    }
    const parts = line.split(' ');
    if (parts[0] === 'ensure') {
      return (
        <>
          <span className="tok-kw">ensure</span>
          <span className="tok-str">{' ' + parts.slice(1).join(' ')}</span>
        </>
      );
    }
    return line;
  }

  // Split out trailing comments for Lua / SQL
  const commentMarker = language === 'sql' ? '--' : '--';
  const quoteIdx = line.indexOf("'");
  const cmtIdx = line.indexOf(commentMarker);
  let codePart = line;
  let commentPart = '';

  if (cmtIdx !== -1 && (quoteIdx === -1 || cmtIdx < quoteIdx)) {
    codePart = line.slice(0, cmtIdx);
    commentPart = line.slice(cmtIdx);
  } else if (cmtIdx !== -1) {
    // Check if comment marker appears outside single quotes
    let inQuote = false;
    for (let i = 0; i < line.length - 1; i++) {
      if (line[i] === "'") inQuote = !inQuote;
      if (!inQuote && line[i] === '-' && line[i + 1] === '-') {
        codePart = line.slice(0, i);
        commentPart = line.slice(i);
        break;
      }
    }
  }

  const tokens = codePart.match(/('[^']*'|@[a-zA-Z_]+|\b\d+(?:\.\d+)?\b|[a-zA-Z_][a-zA-Z0-9_]*|[^a-zA-Z0-9_'\s]+|\s+)/g) || [];
  const keywordSet = language === 'sql' ? SQL_KEYWORDS : LUA_KEYWORDS;

  return (
    <>
      {tokens.map((tok, i) => {
        const key = `${lineIdx}-${i}`;
        if (tok.startsWith("'")) {
          return (
            <span key={key} className="tok-str">
              {tok}
            </span>
          );
        }
        if (/^\d/.test(tok)) {
          return (
            <span key={key} className="tok-num">
              {tok}
            </span>
          );
        }
        if (keywordSet.has(tok) || (language === 'sql' && keywordSet.has(tok.toUpperCase()))) {
          return (
            <span key={key} className="tok-kw">
              {tok}
            </span>
          );
        }
        if (
          /^[A-Za-z_][A-Za-z0-9_]*$/.test(tok) &&
          tokens[i + 1] === '('
        ) {
          return (
            <span key={key} className="tok-fn">
              {tok}
            </span>
          );
        }
        return <span key={key}>{tok}</span>;
      })}
      {commentPart && <span className="tok-cmt">{commentPart}</span>}
    </>
  );
}

interface CodeBlockProps {
  files: CodeFile[];
  showLineNumbers?: boolean;
  className?: string;
}

export function CodeBlock({ files, showLineNumbers = false, className = '' }: CodeBlockProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const safeIndex = activeIndex < files.length ? activeIndex : 0;
  const current = files[safeIndex];
  const lines = current.code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-xl border border-[#2a2a34] bg-[#111114]/86 backdrop-blur-md ${className}`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#232329] px-4 py-2.5 bg-[#0e0e11]/88">
        <div className="flex items-center gap-3 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2e2e36]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#2e2e36]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#2e2e36]" />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto" role="tablist">
            {files.map((file, idx) => (
              <button
                key={file.filename}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                  idx === safeIndex
                    ? 'bg-[#1f1f26] text-[#F4F4F5]'
                    : 'text-[#71717A] hover:text-[#D4D4D8]'
                }`}
              >
                {file.filename}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#A1A1AA] transition-colors hover:bg-[#1f1f26] hover:text-[#F4F4F5] whitespace-nowrap shrink-0"
          aria-label="Kopieer code"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#22C55E]" />
              <span>Gekopieerd</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Kopieer</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto p-4 sm:p-5">
        <pre className="font-mono text-[12.5px] leading-[1.7] text-[#D4D4D8] tabular-nums">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                {showLineNumbers && (
                  <span className="mr-4 inline-block w-6 select-none text-right text-[#52525B]">
                    {i + 1}
                  </span>
                )}
                <span className="flex-1 whitespace-pre">
                  {highlightLine(line, current.language, i)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
