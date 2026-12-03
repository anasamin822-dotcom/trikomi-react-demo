import { observer } from 'mobx-react-lite';
import { DESIGN_SCALE, getClockwisePath, drawUniversalHole, getPatternCanvasCached } from '@trikomi/core/box';
import { configStore } from '../store/ConfigStore';
import { GridIcon, ExpandIcon, DownloadIcon } from './Icons';
/* Left panel: live preview of the current dieline (same layout data the 2D
 * editor draws) + the real dieline SVG export. */

const flapPath = (cmds, w, h, factorX, scale) => {
  let d = '';
  cmds.forEach((cmd) => {
    const cx = cmd.x * factorX * w * scale;
    const cy = -cmd.y * h * scale;
    if (cmd.type === 'M') d += `M ${cx} ${cy} `;
    else if (cmd.type === 'L') d += `L ${cx} ${cy} `;
    else if (cmd.type === 'C') {
      d += `C ${cmd.cp1x * factorX * w * scale} ${-cmd.cp1y * h * scale}, ${cmd.cp2x * factorX * w * scale} ${-cmd.cp2y * h * scale}, ${cx} ${cy} `;
    }
  });
  return d + 'Z';
};

const holePath = (hole, factorX, h, scale) => {
  const parts = [];
  const adapter = {
    moveTo: (x, y) => parts.push(`M ${x} ${y}`),
    lineTo: (x, y) => parts.push(`L ${x} ${y}`),
    bezierCurveTo: (a, b, c, d2, x, y) => parts.push(`C ${a} ${b}, ${c} ${d2}, ${x} ${y}`),
    closePath: () => parts.push('Z'),
  };
  const cx = hole.x * factorX * scale;
  const cy = -h * scale / 2 - hole.y * scale;
  drawUniversalHole(adapter, hole, cx, cy, scale, 0, factorX, false, false, configStore.templates);
  return parts.join(' ');
};

const DielineSvg = observer(() => {
  const { flattenedLayout, layoutBounds } = configStore;
  const scale = DESIGN_SCALE;
  const pad = 24;
  const w = Math.max(1, layoutBounds.width);
  const h = Math.max(1, layoutBounds.height);
  /* Same fill the 2D editor uses: the active pattern texture tinted with the
   * box colour, or the plain colour for a solid finish. */
  const tint = configStore.rootNode?.color || '#d9a85c';
  const patCanvas = configStore.activePattern !== 'none' ? getPatternCanvasCached(configStore.activePattern, tint) : null;
  const patUrl = patCanvas ? patCanvas.toDataURL() : null;
  const patSize = patCanvas ? Math.max(patCanvas.width, patCanvas.height) : 0;
  return (
    <svg
      className="dieline-svg"
      viewBox={`${layoutBounds.minX - pad} ${layoutBounds.minY - pad} ${w + pad * 2} ${h + pad * 2}`}
      preserveAspectRatio="xMidYMid meet"
    >
      {patUrl && (
        <defs>
          <pattern id="dieline-pat" patternUnits="userSpaceOnUse" width={patSize} height={patSize}>
            <image href={patUrl} x={0} y={0} width={patSize} height={patSize} preserveAspectRatio="none"/>
          </pattern>
        </defs>
      )}
      {Object.values(flattenedLayout).map(({ node, x, y, w: pw, h: ph, rotation }) => {
        const factorX = node.flipped ? -1 : 1;
        const fill = patUrl ? 'url(#dieline-pat)' : (node.color || '#d9a85c');
        let body;
        if (node.type === 'panel') {
          body = <rect x={-pw * scale / 2} y={-ph * scale} width={Math.max(1, pw * scale)} height={Math.max(1, ph * scale)} fill={fill} />;
        } else {
          const template = node.shapeTemplateId ? configStore.templates[node.shapeTemplateId] : null;
          const path = template ? template.path : [];
          body = path.length > 0
            ? <path d={flapPath(getClockwisePath(path, !!node.flipped), pw, ph, factorX, scale)} fill={fill} />
            : <rect x={-pw * scale / 2} y={-ph * scale} width={Math.max(1, pw * scale)} height={Math.max(1, ph * scale)} fill={fill} />;
        }
        return (
          <g key={node.id} transform={`translate(${x} ${y}) rotate(${rotation})`}>
            {body}
            {node.holes && node.holes.length > 0 && node.holes.map((hole) => (
              <path key={hole.id} d={holePath(hole, factorX, ph, scale)} fill="#0B0B20" stroke="none" />
            ))}
            <text x={0} y={-ph * scale / 2 + 20} textAnchor="middle" fontSize={18} fill="rgba(0,0,0,0.5)">{node.name}</text>
          </g>
        );
      })}
    </svg>
  );
});

export function DielinePanel({ onExpand, onDownload }) {
  return (
    <div className="dieline-panel">
      <div className="dieline-head">
        <GridIcon size={22} color="#C6C4E4"/>
        <span className="dieline-title">Dieline Preview</span>
        <span className="dieline-expand" onClick={onExpand} title="Open 2D editor"><ExpandIcon size={20} color="#C6C4E4"/></span>
      </div>
      <div className="dieline-body"><DielineSvg/></div>
      <div className="dieline-download" onClick={onDownload}>
        <DownloadIcon size={22}/>
        <span>Download Dieline</span>
      </div>
    </div>
  );
}
