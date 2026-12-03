import { ArrowRightIcon, DownloadIcon } from './Icons';
/* Bottom-right export button. */

export function ExportButton({ label = 'Export Design' }) {
  return (
    <div className="export">
      <DownloadIcon/>
      <span>{label}</span>
      <ArrowRightIcon/>
    </div>
  );
}
