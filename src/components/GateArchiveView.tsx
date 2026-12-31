import { useState } from 'react';
import { ArrowLeft, ExternalLink, FileText, KeyRound } from 'lucide-react';
import {
  GATE_ARCHIVE_PAPERS,
  GATE_ARCHIVE_TOTAL_PAGES,
  getArchivePageUrl,
} from '../data/gateArchiveIndex';

interface GateArchiveViewProps {
  onBackToSubjects: () => void;
}

export function GateArchiveView({ onBackToSubjects }: GateArchiveViewProps) {
  const [selectedPaperId, setSelectedPaperId] = useState<string>(
    GATE_ARCHIVE_PAPERS[0].id
  );
  const [showViewer, setShowViewer] = useState<boolean>(false);

  const selectedPaper =
    GATE_ARCHIVE_PAPERS.find((p) => p.id === selectedPaperId) ??
    GATE_ARCHIVE_PAPERS[0];

  const handlePreviewPaper = (paperId: string) => {
    setSelectedPaperId(paperId);
    setShowViewer(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToSubjects}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Subjects
          </button>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            GATE CS 2016–2026 Complete PDF Archive
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            All {GATE_ARCHIVE_PAPERS.length} official papers ({GATE_ARCHIVE_TOTAL_PAGES}{' '}
            pages) indexed year-wise. Open any paper directly at its exact page.
          </p>
        </div>

        <a
          href={getArchivePageUrl(2)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Open Full PDF (p.2 Index)
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {showViewer && (
        <section
          aria-label="Embedded PDF Viewer"
          className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
            <div>
              <p className="font-display text-sm font-semibold text-slate-900">
                {selectedPaper.label}
              </p>
              <p className="font-mono-math text-xs text-slate-500">
                {selectedPaper.institute} · Archive pages {selectedPaper.startPage}–
                {selectedPaper.endPage}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={getArchivePageUrl(selectedPaper.startPage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                New Tab
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setShowViewer(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Hide Viewer
              </button>
            </div>
          </div>
          <iframe
            key={selectedPaper.id}
            src={getArchivePageUrl(selectedPaper.startPage)}
            title={`${selectedPaper.label} PDF Viewer`}
            className="h-[68vh] w-full bg-slate-100"
          />
        </section>
      )}

      <section aria-label="Year-wise paper index" className="mt-6">
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3.5">Year &amp; Paper</th>
                <th className="px-4 py-3.5">Organizing Institute</th>
                <th className="px-4 py-3.5">Archive Pages</th>
                <th className="px-4 py-3.5">Answer Key</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {GATE_ARCHIVE_PAPERS.map((paper) => {
                const isSelected = showViewer && paper.id === selectedPaperId;
                return (
                  <tr
                    key={paper.id}
                    className={
                      isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                    }
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      <span className="font-mono-math mr-2 font-semibold text-slate-900">
                        {paper.year}
                      </span>
                      <span className="text-slate-600">{paper.session}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {paper.institute}
                    </td>
                    <td className="font-mono-math px-4 py-3.5 text-xs text-slate-600">
                      pp. {paper.startPage}–{paper.endPage}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {paper.hasOfficialKey ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                          Official key
                        </span>
                      ) : (
                        <span className="text-slate-500">Question paper</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handlePreviewPaper(paper.id)}
                          className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100"
                        >
                          View Here
                        </button>
                        <a
                          href={getArchivePageUrl(paper.startPage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          Open
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
