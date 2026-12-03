import { BottomBar } from './BottomBar';
import { BrandPill } from './BrandPill';
import { ExportButton } from './ExportButton';
import { GizmoCube } from './GizmoCube';
import { CubeIcon, ExpandIcon, GridIcon, HomeIcon, ImageIcon, MinusIcon, PlusIcon, SplitIcon, TextIcon } from './Icons';
import { ControlPanel } from './Panel';
import { CustomThumb, MailerThumb, OpenTrayThumb, TuckEndThumb } from './ShapeThumbs';
import { ToolRail } from './ToolRail';
import { ViewSwitcher } from './ViewSwitcher';
/* App - composes the configurator UI from its components.
 * All content is props/data-driven; defaults reproduce the approved mockup. */

const DEFAULT_VIEWS = [
  { key: '3d',    label: '3D View',    icon: ({ active }) => <CubeIcon size={26} color={active ? '#fff' : '#C6C4E4'} strokeWidth={1.8}/> },
  { key: '2d',    label: '2D View',    icon: () => <GridIcon size={26}/> },
  { key: 'split', label: 'Split View', icon: () => <SplitIcon size={26}/> },
];

const DEFAULT_TOOLS = [
  { key: 'home',   icon: <HomeIcon/> },
  { key: 'plus',   icon: <PlusIcon/> },
  { key: 'minus',  icon: <MinusIcon/> },
  { key: 'cube',   icon: <CubeIcon size={28} strokeWidth={1.8}/> },
  { key: 'expand', icon: <ExpandIcon/> },
];

const DEFAULT_STEPS = [
  { num: 1, label: 'Shape' },
  { num: 2, label: 'Style' },
  { num: 3, label: 'Design' },
  { num: 4, label: 'Finish' },
];

const DEFAULT_SHAPES = [
  { key: 'tuck-end',  label: 'Tuck End',  thumb: <TuckEndThumb/> },
  { key: 'open-tray', label: 'Open Tray', thumb: <OpenTrayThumb/> },
  { key: 'mailer',    label: 'Mailer',    thumb: <MailerThumb/> },
  { key: 'custom',    label: 'Custom',    thumb: <CustomThumb/> },
];

const DEFAULT_DIMENSIONS = [
  { label: 'Width',  value: 220, fraction: 0.577 },
  { label: 'Height', value: 150, fraction: 0.643 },
  { label: 'Depth',  value: 70,  fraction: 0.341 },
];

const DEFAULT_ACTIONS = [
  { key: 'add-text',  label: 'Add Text',  icon: <TextIcon/> },
  { key: 'add-image', label: 'Add Image', icon: <ImageIcon/> },
];

export function StageUI({
  brandName = 'Trikomi',
  brandSub = 'Packaging Studio',
  views = DEFAULT_VIEWS,
  activeView = '3d',
  tools = DEFAULT_TOOLS,
  steps = DEFAULT_STEPS,
  activeStep = 1,
  panelTitle = 'Choose Box Shape',
  shapes = DEFAULT_SHAPES,
  selectedShape = 'mailer',
  units = ['in', 'mm', 'cm'],
  activeUnit = 'mm',
  dimensions = DEFAULT_DIMENSIONS,
  moreSub = 'Panel settings, cutouts, cloth lining, printing',
  nextLabel = 'Next: Style',
  foldFraction = 0.503,
  actions = DEFAULT_ACTIONS,
  exportLabel = 'Export Design',
}) {
  return (
    <div className="app">
      <BrandPill name={brandName} sub={brandSub}/>
      <ViewSwitcher views={views} active={activeView}/>
      <ToolRail tools={tools}/>
      <GizmoCube/>
      <ControlPanel
        steps={steps}
        activeStep={activeStep}
        title={panelTitle}
        shapes={shapes}
        selectedShape={selectedShape}
        units={units}
        activeUnit={activeUnit}
        dimensions={dimensions}
        moreTitle="More options"
        moreSub={moreSub}
        nextLabel={nextLabel}
      />
      <BottomBar fraction={foldFraction} actions={actions}/>
      <ExportButton label={exportLabel}/>
    </div>
  );
}
