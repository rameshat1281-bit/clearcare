import { useMemo, useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, Search } from 'lucide-react';
import { HEALTH_ARTICLES, SYMPTOM_TRIAGE_GUIDES } from '../data/healthKnowledge';
import { HealthArticle } from '../types/health';

interface HealthGuidesViewProps {
  selectedArticleId: string | null;
  onSelectArticle: (id: string | null) => void;
}

const CATEGORIES: ('All' | HealthArticle['category'])[] = [
  'All',
  'Vital Signs & Labs',
  'Preventive Care',
  'Everyday Conditions',
  'Care Navigation',
];

export function HealthGuidesView({
  selectedArticleId,
  onSelectArticle,
}: HealthGuidesViewProps) {
  const [category, setCategory] = useState<'All' | HealthArticle['category']>('All');
  const [search, setSearch] = useState('');
  const [activeTriageId, setActiveTriageId] = useState(SYMPTOM_TRIAGE_GUIDES[0].id);

  const filteredArticles = useMemo(() => {
    return HEALTH_ARTICLES.filter((a) => {
      if (category !== 'All' && a.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.keyTakeaways.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [category, search]);

  const activeArticle =
    filteredArticles.find((a) => a.id === selectedArticleId) ??
    filteredArticles[0] ??
    null;

  const activeTriage =
    SYMPTOM_TRIAGE_GUIDES.find((g) => g.id === activeTriageId) ??
    SYMPTOM_TRIAGE_GUIDES[0];

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search health topics..."
            className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 w-60"
          />
        </div>
      </div>

      {/* Master-Detail Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Plain-Language Health Library ({filteredArticles.length})
            </h2>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600">
                No guides matched &ldquo;{search}&rdquo;.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredArticles.map((article) => {
                const isSelected = activeArticle?.id === article.id;
                return (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => onSelectArticle(article.id)}
                    className={`w-full text-left p-4 transition-colors ${
                      isSelected ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs text-slate-500 mb-1">
                      {article.category} · {article.readTime}
                    </div>
                    <div
                      className={`text-sm font-semibold ${
                        isSelected ? 'text-teal-900' : 'text-slate-900'
                      }`}
                    >
                      {article.title}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {article.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail Reader */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          {!activeArticle ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Select a health topic on the left to read practical guidance.
            </div>
          ) : (
            <article className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <BookOpen className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>{activeArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.readTime}</span>
                </div>
                <h2 className="text-xl font-semibold text-slate-900">
                  {activeArticle.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-[68ch]">
                  {activeArticle.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
                  Key Takeaways
                </h3>
                <ul className="space-y-2">
                  {activeArticle.keyTakeaways.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2
                        className="w-4 h-4 text-teal-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {activeArticle.normalRanges && (
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
                    Standard Reference Values
                  </h3>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                          <th className="py-2 px-3">Measure</th>
                          <th className="py-2 px-3">Range</th>
                          <th className="py-2 px-3">Meaning</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeArticle.normalRanges.map((row) => (
                          <tr key={row.label}>
                            <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                              {row.label}
                            </td>
                            <td className="py-2 px-3 font-mono tabular-nums text-teal-800 whitespace-nowrap">
                              {row.range}
                            </td>
                            <td className="py-2 px-3 text-slate-600">{row.meaning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Practical Next Steps
                </h3>
                <ol className="space-y-1.5 list-decimal list-inside text-sm text-slate-700">
                  {activeArticle.actionSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-lg flex items-start gap-3">
                <AlertCircle
                  className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-xs text-slate-800 leading-relaxed">
                  <strong className="font-semibold text-slate-900">
                    When to seek medical care:{' '}
                  </strong>
                  {activeArticle.whenToSeekCare}
                </div>
              </div>
            </article>
          )}
        </div>
      </div>

      {/* Symptom & Care Level Quick Reference */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Symptom Care-Level Reference
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Educational guidance only — always call emergency services for severe or sudden symptoms
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {SYMPTOM_TRIAGE_GUIDES.map((guide) => (
              <button
                key={guide.id}
                type="button"
                onClick={() => setActiveTriageId(guide.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTriageId === guide.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {guide.symptomGroup}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
          <div className="p-4 border border-slate-200 rounded-lg">
            <h3 className="text-xs font-semibold text-emerald-800 mb-2">
              Home Rest &amp; Monitor
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {activeTriage.selfCareSigns.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 border border-slate-200 rounded-lg">
            <h3 className="text-xs font-semibold text-slate-900 mb-2">
              Schedule Primary Clinic
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {activeTriage.routineVisitSigns.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 border border-amber-200 bg-amber-50/40 rounded-lg">
            <h3 className="text-xs font-semibold text-amber-800 mb-2">
              Same-Day Urgent Care
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {activeTriage.urgentCareSigns.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 border border-red-200 bg-red-50/40 rounded-lg">
            <h3 className="text-xs font-semibold text-red-800 mb-2">
              Emergency Room / 911
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {activeTriage.emergencySigns.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
