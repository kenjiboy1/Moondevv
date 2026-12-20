import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { DOC_SECTIONS } from '../data/docs';
import { CodeBlock } from '../components/CodeBlock';

export function DocsPage() {
  const [activeId, setActiveId] = useState(DOC_SECTIONS[0].id);
  const [search, setSearch] = useState('');
  const [framework, setFramework] = useState<'QBCore' | 'ESX' | 'Qbox'>('QBCore');

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DOC_SECTIONS;
    return DOC_SECTIONS.filter(
      (sec) =>
        sec.title.toLowerCase().includes(q) ||
        sec.summary.toLowerCase().includes(q) ||
        sec.group.toLowerCase().includes(q)
    );
  }, [search]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof DOC_SECTIONS>();
    for (const sec of filteredSections) {
      const existing = map.get(sec.group) || [];
      existing.push(sec);
      map.set(sec.group, existing);
    }
    return Array.from(map.entries());
  }, [filteredSections]);

  const currentIdx = DOC_SECTIONS.findIndex((s) => s.id === activeId);
  const current = DOC_SECTIONS[currentIdx] ?? DOC_SECTIONS[0];
  const prevDoc = currentIdx > 0 ? DOC_SECTIONS[currentIdx - 1] : null;
  const nextDoc =
    currentIdx < DOC_SECTIONS.length - 1 ? DOC_SECTIONS[currentIdx + 1] : null;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="sticky top-24">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Zoek in docs..."
                className="h-10 w-full rounded-lg border border-[#232329] bg-[#111114] pl-9 pr-3 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#8B5CF6] focus:outline-none"
              />
            </label>

            <nav className="mt-6 space-y-6" aria-label="Documentatie navigatie">
              {groups.map(([group, items]) => (
                <div key={group}>
                  <p className="mb-2 px-2 text-xs font-semibold text-[#71717A]">
                    {group}
                  </p>
                  <ul className="space-y-0.5">
                    {items.map((item) => {
                      const active = item.id === current.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => setActiveId(item.id)}
                            className={`flex w-full items-center rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                              active
                                ? 'bg-[#191922] font-medium text-[#F4F4F5]'
                                : 'text-[#A1A1AA] hover:bg-[#131318] hover:text-[#F4F4F5]'
                            }`}
                          >
                            {item.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              {groups.length === 0 && (
                <p className="px-2 text-xs text-[#71717A]">
                  Geen documentatie gevonden voor &ldquo;{search}&rdquo;.
                </p>
              )}
            </nav>
          </div>
        </aside>

        {/* Article */}
        <article className="lg:col-span-9">
          <div className="border-b border-[#232329] pb-6">
            <p className="font-mono text-xs text-[#71717A]">
              {current.group} · Bijgewerkt {current.updatedAt}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#F4F4F5]">
              {current.title}
            </h1>
            <p className="mt-3 max-w-[65ch] text-base leading-[1.6] text-[#A1A1AA]">
              {current.summary}
            </p>
          </div>

          <div className="mt-8 space-y-6">
            {current.blocks.map((block, idx) => {
              switch (block.type) {
                case 'paragraph':
                  return (
                    <p key={idx} className="max-w-[70ch] text-[15px] leading-[1.7] text-[#D4D4D8]">
                      {block.text}
                    </p>
                  );
                case 'heading':
                  return (
                    <h2 key={idx} className="pt-3 text-xl font-semibold text-[#F4F4F5]">
                      {block.text}
                    </h2>
                  );
                case 'list':
                  return (
                    <ul key={idx} className="space-y-2 pl-5 list-disc text-[15px] leading-[1.65] text-[#D4D4D8]">
                      {block.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  );
                case 'note':
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#2c2c38] bg-[#13131a] p-5"
                    >
                      <p className="text-sm font-semibold text-[#C4B5FD]">{block.title}</p>
                      <p className="mt-1.5 text-sm leading-[1.6] text-[#D4D4D8]">
                        {block.text}
                      </p>
                    </div>
                  );
                case 'code':
                  return (
                    <CodeBlock
                      key={idx}
                      files={[
                        {
                          filename: block.filename,
                          language: block.language,
                          code: block.code,
                        },
                      ]}
                      showLineNumbers
                    />
                  );
                case 'framework-code':
                  return (
                    <div key={idx} className="space-y-3">
                      <div className="inline-flex rounded-lg border border-[#232329] bg-[#111114] p-1">
                        {(['QBCore', 'ESX', 'Qbox'] as const).map((fw) => (
                          <button
                            key={fw}
                            type="button"
                            onClick={() => setFramework(fw)}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                              framework === fw
                                ? 'bg-[#23232c] text-[#F4F4F5]'
                                : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                            }`}
                          >
                            {fw}
                          </button>
                        ))}
                      </div>
                      <CodeBlock
                        files={[
                          {
                            filename: `${block.filename} (${framework})`,
                            language: 'lua',
                            code: block.snippets[framework],
                          },
                        ]}
                        showLineNumbers
                      />
                    </div>
                  );
                case 'table':
                  return (
                    <div key={idx} className="overflow-x-auto rounded-xl border border-[#232329] bg-[#111114]">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#232329] bg-[#0e0e11] text-xs font-semibold text-[#A1A1AA]">
                          <tr>
                            {block.headers.map((h) => (
                              <th key={h} className="px-4 py-3 whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1f1f26]">
                          {block.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[#15151b]">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 align-top leading-relaxed ${
                                    cIdx === 0
                                      ? 'font-mono text-xs text-[#E4E4E7]'
                                      : 'text-[#A1A1AA]'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
              }
            })}
          </div>

          {/* Prev / Next */}
          <div className="mt-12 flex flex-col gap-3 border-t border-[#232329] pt-6 sm:flex-row sm:items-center sm:justify-between">
            {prevDoc ? (
              <button
                type="button"
                onClick={() => setActiveId(prevDoc.id)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{prevDoc.title}</span>
              </button>
            ) : (
              <span />
            )}

            {nextDoc && (
              <button
                type="button"
                onClick={() => setActiveId(nextDoc.id)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#C4B5FD]"
              >
                <span>{nextDoc.title}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
