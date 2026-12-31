import { APP_VERSION } from '../utils/appVersion';

interface LayoutFooterProps {
  dark?: boolean;
}

export function LayoutFooter({ dark = false }: LayoutFooterProps) {
  return (
    <footer
      className={`border-t px-4 py-5 text-center text-xs ${
        dark
          ? 'border-slate-800 bg-[#0B1120] text-slate-400'
          : 'border-slate-200 bg-white text-slate-500'
      }`}
    >
      <p>
        GatePrep v{APP_VERSION} ·{' '}
        <span className={dark ? 'font-semibold text-slate-200' : 'font-semibold text-slate-800'}>
          Developed by @ashvin_likhar05
        </span>
      </p>
    </footer>
  );
}
