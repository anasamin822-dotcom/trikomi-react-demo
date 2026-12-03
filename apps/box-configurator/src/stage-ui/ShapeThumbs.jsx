/* Box-shape thumbnails: renders of the real box models, transparent background. */
import tuckEnd from '../assets/shape-tuck-end.png';
import openTray from '../assets/shape-open-tray.png';
import mailer from '../assets/shape-mailer.png';
import custom from '../assets/shape-custom.png';

const Thumb = ({ src, alt }) => (
  <img className="thumb" src={src} alt={alt} style={{ width: 'calc(var(--u)*80)', height: 'calc(var(--u)*58)', objectFit: 'contain' }} />
);

export function TuckEndThumb() { return <Thumb src={tuckEnd} alt="Tuck End" />; }
export function OpenTrayThumb() { return <Thumb src={openTray} alt="Open Tray" />; }
export function MailerThumb() { return <Thumb src={mailer} alt="Mailer" />; }
export function CustomThumb() { return <Thumb src={custom} alt="Custom" />; }
