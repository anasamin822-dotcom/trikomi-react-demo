import { ArrowRightIcon, DownloadIcon } from './Icons';
/* Bottom-right export button. */

export function ExportButton({ label = 'Export Design', onClick }) {
  return (
    <div className="export" onClick={onClick} style={{ cursor: 'pointer' }}>
      <DownloadIcon/>
      <span>{label}</span>
      <ArrowRightIcon/>
    </div>
  );
}
