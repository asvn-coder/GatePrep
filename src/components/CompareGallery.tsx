import { useState } from 'react';
import { ArrowRight, Check, LayoutGrid } from 'lucide-react';
import {
  DESIGN_OPTIONS,
  type SelectableDesign,
} from '../data/sampleQuestions';

interface CompareGalleryProps {
  selectedDesign: SelectableDesign;
  onTryLive: (design: SelectableDesign) => void;
  onChooseDesign: (design: SelectableDesign) => void;
}

export function CompareGallery({
  selectedDesign,
  onTryLive,
  onChooseDesign,
}: CompareGalleryProps) {
  const [batchFilter, setBatchFilter] = useState<'new' | 'all'>('new');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleOptions =
    batchFilter === 'new'
      ? DESIGN_OPTIONS.filter((opt) => opt.batch === 'new')
      : DESIGN_OPTIONS;

  return (
    <main className="min-h-[calc(100vh-61px)] bg-[#F5F6FA] text-slate-900">
      <div className="mx-auto max-w-[1360px] px-5 py-6 sm:px-8 lg:py-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-700">
              Fresh UI/UX Concepts · Batch 2
            </p>
            <h1 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              Three completely different design directions
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Pehle wale options simple lage the — ye teen bilkul naye modern
              styles hain: <strong>Bento Workbook</strong> (colorful blocks),{' '}
              <strong>Minimal Notebook</strong> (Notion-style open page), aur{' '}
              <strong>Aurora Glass</strong> (frosted glass). Live try karke
              batayein konsa best lag raha hai.
            </p>
          </div>

          <div
            className="flex items-center gap-1 rounded-xl bg-slate-200/75 p-1"
            role="tablist"
            aria-label="Filter design collections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={batchFilter === 'new'}
              onClick={() => setBatchFilter('new')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                batchFilter === 'new'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              New Styles (3)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={batchFilter === 'all'}
              onClick={() => setBatchFilter('all')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                batchFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Styles (6)
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {visibleOptions.map((option, idx) => {
            const isSelected = option.id === selectedDesign;
            const imgBroken = Boolean(failedImages[option.id]);

            return (
              <article
                key={option.id}
                className={`flex flex-col overflow-hidden rounded-3xl border bg-white transition-shadow hover:shadow-md ${
                  isSelected
                    ? 'border-blue-600 ring-2 ring-blue-600/15'
                    : 'border-slate-200/90'
                }`}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                  {imgBroken ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center text-slate-600">
                      <LayoutGrid className="h-7 w-7" aria-hidden="true" />
                      <span className="font-display text-sm font-semibold">
                        {option.name} Preview
                      </span>
                    </div>
                  ) : (
                    <img
                      src={option.imagePath}
                      alt={`${option.name} interface concept preview`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [option.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs text-slate-500">
                    {option.batch === 'new' ? 'New' : 'Previous'} {idx + 1} ·{' '}
                    {option.bestFor}
                  </p>
                  <h2 className="font-display mt-1.5 text-xl font-bold text-slate-900">
                    {option.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {option.tagline}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                    {option.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex items-center gap-2.5 pt-7">
                    <button
                      type="button"
                      onClick={() => onTryLive(option.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50"
                    >
                      Try Live
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChooseDesign(option.id)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Selected
                        </>
                      ) : (
                        'Choose This'
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
