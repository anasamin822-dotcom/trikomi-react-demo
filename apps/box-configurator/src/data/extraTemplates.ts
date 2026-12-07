import type { BoxNode, ShapeTemplate } from '@trikomi/core/box';

// Extra box presets built app-side on top of the SDK box engine.
// Trees follow the same schema as the SDK templates in @trikomi/core/box.

interface NodeOpts {
  name?: string;
  type?: 'panel' | 'flap';
  folded?: number;
  shape?: string;
  flipped?: boolean;
  animStart?: number;
  animEnd?: number;
  attachments?: BoxNode['attachments'];
}

const node = (id: string, extent: number, o: NodeOpts = {}): BoxNode => ({
  id,
  name: o.name ?? id,
  type: o.type ?? 'panel',
  extent,
  foldedAngle: o.folded ?? -90,
  unfoldedAngle: 0,
  animStart: o.animStart ?? 0,
  animEnd: o.animEnd ?? 0.4,
  color: '#ffffff',
  ...(o.shape ? { shapeTemplateId: o.shape, flipped: o.flipped ?? false } : {}),
  attachments: o.attachments ?? {},
});

const flap = (id: string, extent: number, shape: string, o: NodeOpts = {}): BoxNode =>
  node(id, extent, { type: 'flap', shape, folded: -93, animStart: 0.4, animEnd: 0.7, ...o });

const root = (id: string, crossExtent: number, extent: number, rotation: [number, number, number], attachments: BoxNode['attachments']): BoxNode => ({
  id,
  name: id,
  type: 'panel',
  extent,
  crossExtent,
  rotation,
  foldedAngle: 0,
  unfoldedAngle: 0,
  color: '#ffffff',
  attachments,
});

export const extraFlapTemplates: ShapeTemplate[] = [
  {
    id: 'temp-triangle',
    name: 'Triangle Flap',
    path: [
      { type: 'M', x: -0.5, y: 0 },
      { type: 'L', x: 0.5, y: 0 },
      { type: 'L', x: 0, y: 1 },
      { type: 'L', x: -0.5, y: 0 },
    ],
  } as ShapeTemplate,
  {
    id: 'temp-halfmoon',
    name: 'Half Moon Flap',
    path: [
      { type: 'M', x: -0.5, y: 0 },
      { type: 'L', x: 0.5, y: 0 },
      { type: 'C', x: 0, y: 1, cp1x: 0.5, cp1y: 0.55, cp2x: 0.28, cp2y: 1 },
      { type: 'C', x: -0.5, y: 0, cp1x: -0.28, cp1y: 1, cp2x: -0.5, cp2y: 0.55 },
    ],
  } as ShapeTemplate,
];

export const extraBoxTemplates = [
  {
    id: 'box-reverse-tuck',
    name: 'Reverse Tuck End Box (RTE)',
    description: 'Tuck end box with top and bottom tucks closing in opposite directions. Efficient to stack and ship flat.',
    rootNode: root('rte-back', 1.5, 2, [0, 0, 0], {
      left: node('rte-left', 1, {
        attachments: {
          right: flap('rte-flap-tl', 0.5, 'temp-sideflap'),
          left: flap('rte-flap-bl', 0.5, 'temp-sideflap'),
        },
      }),
      right: node('rte-right', 1, {
        attachments: {
          left: flap('rte-flap-tr', 0.5, 'temp-sideflap'),
          right: flap('rte-flap-br', 0.5, 'temp-sideflap'),
          top: node('rte-front', 1.5, {
            attachments: {
              top: flap('rte-gum', 0.3, 'temp-gum', { animStart: 0.3, animEnd: 0.55 }),
              right: node('rte-bottom', 1, {
                animStart: 0.65,
                animEnd: 0.85,
                attachments: {
                  top: flap('rte-tuck-b', 0.5, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
                },
              }),
            },
          }),
        },
      }),
      top: node('rte-top', 1, {
        animStart: 0.65,
        animEnd: 0.85,
        attachments: {
          top: flap('rte-tuck-t', 0.5, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
        },
      }),
    }),
  },
  {
    id: 'box-autolock',
    name: 'Auto-Lock Bottom Box',
    description: 'Crash-lock bottom that snaps into place when the box is opened. Standard tuck top. Ideal for heavier items.',
    rootNode: root('al-back', 1.5, 2, [0, 0, 0], {
      left: node('al-left', 1, {
        attachments: {
          right: flap('al-flap-tl', 0.5, 'temp-sideflap'),
          left: flap('al-lock-l', 0.5, 'temp-sideflap', { folded: -150 }),
        },
      }),
      right: node('al-right', 1, {
        attachments: {
          left: flap('al-flap-tr', 0.5, 'temp-sideflap'),
          right: flap('al-lock-r', 0.5, 'temp-sideflap', { folded: -150 }),
          top: node('al-front', 1.5, {
            attachments: {
              top: flap('al-gum', 0.3, 'temp-gum', { animStart: 0.3, animEnd: 0.55 }),
              right: flap('al-lock-f', 0.95, 'temp-sideflap', { folded: -120, animStart: 0.5, animEnd: 0.75 }),
            },
          }),
        },
      }),
      top: node('al-top', 1, {
        animStart: 0.65,
        animEnd: 0.85,
        attachments: {
          top: flap('al-tuck-t', 0.5, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
        },
      }),
      bottom: flap('al-lock-b', 0.95, 'temp-sideflap', { folded: -120, animStart: 0.5, animEnd: 0.75 }),
    }),
  },
  {
    id: 'box-gable',
    name: 'Gable Top Box',
    description: 'Carry-style box with a peaked gable top and handle closure. Popular for food, gifts and party packs.',
    rootNode: root('gb-back', 1.5, 2, [0, 0, 0], {
      left: node('gb-left', 1, {
        attachments: {
          right: flap('gb-gable-l', 0.9, 'temp-triangle', { folded: -90 }),
          left: flap('gb-dust-lb', 0.5, 'temp-sideflap'),
        },
      }),
      right: node('gb-right', 1, {
        attachments: {
          left: flap('gb-gable-r', 0.9, 'temp-triangle', { folded: -90 }),
          right: flap('gb-dust-rb', 0.5, 'temp-sideflap'),
          top: node('gb-front', 1.5, {
            attachments: {
              top: flap('gb-gum', 0.3, 'temp-gum', { animStart: 0.3, animEnd: 0.55 }),
              left: node('gb-roof-f', 0.7, { folded: 45, animStart: 0.65, animEnd: 0.85 }),
            },
          }),
        },
      }),
      top: node('gb-roof-b', 0.7, {
        folded: -45,
        animStart: 0.65,
        animEnd: 0.85,
        attachments: {
          top: flap('gb-handle', 0.35, 'temp-gum', { folded: -135, animStart: 0.85, animEnd: 1 }),
        },
      }),
      bottom: node('gb-bottom', 1, {
        animStart: 0.65,
        animEnd: 0.85,
        attachments: {
          top: flap('gb-tuck-b', 0.5, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
        },
      }),
    }),
  },
  {
    id: 'box-pillow',
    name: 'Pillow Box',
    description: 'Curved pillow-shaped pack with half-moon end closures. Used for apparel, gifts and small retail items.',
    rootNode: root('pw-a', 1.2, 2.2, [0, 0, 0], {
      top: flap('pw-end-at', 0.5, 'temp-halfmoon', { folded: -60 }),
      bottom: flap('pw-end-ab', 0.5, 'temp-halfmoon', { folded: -60 }),
      right: node('pw-b', 1.2, {
        folded: -170,
        attachments: {
          top: flap('pw-gum', 0.25, 'temp-gum', { folded: -170 }),
          left: flap('pw-end-bl', 0.5, 'temp-halfmoon', { folded: -60 }),
          right: flap('pw-end-br', 0.5, 'temp-halfmoon', { folded: -60 }),
        },
      }),
    }),
  },
  {
    id: 'box-sleeve',
    name: 'Sliding Sleeve',
    description: 'Open-ended rectangular sleeve that slides over a tray or product. Common for food trays and gift boxes.',
    rootNode: root('sl-back', 2.2, 0.9, [0, 0, 0], {
      right: node('sl-right', 1.4, {
        attachments: {
          top: node('sl-front', 2.2, {
            attachments: {
              top: node('sl-left', 1.4, {
                attachments: {
                  top: flap('sl-gum', 0.3, 'temp-gum', { folded: -90 }),
                },
              }),
            },
          }),
        },
      }),
    }),
  },
  {
    id: 'box-display',
    name: 'Counter Display Box',
    description: 'Open tray with a tall back panel for branding. Used on retail counters for small products.',
    rootNode: root('dp-base', 1.8, 1.2, [90, 0, 0], {
      bottom: node('dp-front', 0.5),
      left: node('dp-left', 0.5, {
        attachments: {
          left: flap('dp-tab-l1', 0.25, 'temp-sideflap'),
          right: flap('dp-tab-l2', 0.25, 'temp-sideflap'),
        },
      }),
      right: node('dp-right', 0.5, {
        attachments: {
          left: flap('dp-tab-r1', 0.25, 'temp-sideflap'),
          right: flap('dp-tab-r2', 0.25, 'temp-sideflap'),
        },
      }),
      top: node('dp-back', 2.2, {
        attachments: {
          left: flap('dp-wing-l', 0.4, 'temp-sideflap'),
          right: flap('dp-wing-r', 0.4, 'temp-sideflap'),
        },
      }),
    }),
  },
  {
    id: 'box-rsc',
    name: 'Regular Slotted Carton (RSC)',
    description: 'Standard shipping carton with four top and bottom flaps meeting in the middle. The workhorse of e-commerce.',
    rootNode: root('rsc-front', 2.4, 1.6, [0, 0, 0], {
      top: flap('rsc-flap-ft', 0.6, 'temp-sideflap', { folded: -90 }),
      bottom: flap('rsc-flap-fb', 0.6, 'temp-sideflap', { folded: -90 }),
      right: node('rsc-side1', 1.2, {
        attachments: {
          left: flap('rsc-flap-s1t', 0.6, 'temp-sideflap', { folded: -90 }),
          right: flap('rsc-flap-s1b', 0.6, 'temp-sideflap', { folded: -90 }),
          top: node('rsc-back', 2.4, {
            attachments: {
              left: flap('rsc-flap-bt', 0.6, 'temp-sideflap', { folded: -90 }),
              right: flap('rsc-flap-bb', 0.6, 'temp-sideflap', { folded: -90 }),
              top: node('rsc-side2', 1.2, {
                attachments: {
                  left: flap('rsc-flap-s2t', 0.6, 'temp-sideflap', { folded: -90 }),
                  right: flap('rsc-flap-s2b', 0.6, 'temp-sideflap', { folded: -90 }),
                  top: flap('rsc-gum', 0.35, 'temp-gum', { folded: -90 }),
                },
              }),
            },
          }),
        },
      }),
    }),
  },
  {
    id: 'box-rollend',
    name: 'Roll-End Tuck Front Mailer',
    description: 'Mailer with a double-thick rolled front wall and locking lid tab. Extra rigid, premium unboxing feel.',
    rootNode: root('re-bottom', 2, 2, [90, 0, 0], {
      left: node('re-wall-l', 0.8, {
        attachments: {
          left: flap('re-flap-lt', 0.5, 'temp-sideflap', { animStart: 0.35, animEnd: 0.55 }),
          right: flap('re-flap-lb', 0.5, 'temp-sideflap', { animStart: 0.35, animEnd: 0.55 }),
        },
      }),
      right: node('re-wall-r', 0.8, {
        attachments: {
          left: flap('re-flap-rt', 0.5, 'temp-sideflap', { animStart: 0.35, animEnd: 0.55 }),
          right: flap('re-flap-rb', 0.5, 'temp-sideflap', { animStart: 0.35, animEnd: 0.55 }),
        },
      }),
      bottom: node('re-wall-f', 0.8, {
        animStart: 0.55,
        animEnd: 0.75,
        attachments: {
          top: node('re-inner-f', 0.8, {
            folded: -180,
            animStart: 0.75,
            animEnd: 0.9,
            attachments: {
              top: flap('re-tuck-f', 0.35, 'temp-tuck', { animStart: 0.9, animEnd: 1 }),
            },
          }),
        },
      }),
      top: node('re-wall-b', 0.8, {
        attachments: {
          top: node('re-lid', 2, {
            animStart: 0.55,
            animEnd: 0.85,
            attachments: {
              left: flap('re-lid-flap-l', 0.65, 'temp-sideflap', { animStart: 0.75, animEnd: 0.9 }),
              right: flap('re-lid-flap-r', 0.65, 'temp-sideflap', { animStart: 0.75, animEnd: 0.9 }),
              top: flap('re-lid-tuck', 0.5, 'temp-tablock', { animStart: 0.85, animEnd: 1 }),
            },
          }),
        },
      }),
    }),
  },
  {
    id: 'box-hexagon',
    name: 'Hexagon Box',
    description: 'Six-sided tube with fold-over flaps. A specialty shape for candles, jars and gift packaging.',
    rootNode: root('hx-1', 0.9, 1.6, [0, 0, 0], {
      top: flap('hx-flap-t1', 0.7, 'temp-sideflap', { folded: -90 }),
      bottom: flap('hx-flap-b1', 0.7, 'temp-sideflap', { folded: -90 }),
      right: node('hx-2', 0.9, {
        folded: -60,
        attachments: {
          left: flap('hx-flap-t2', 0.7, 'temp-sideflap', { folded: -90 }),
          right: flap('hx-flap-b2', 0.7, 'temp-sideflap', { folded: -90 }),
          top: node('hx-3', 0.9, {
            folded: -60,
            attachments: {
              left: flap('hx-flap-t3', 0.7, 'temp-sideflap', { folded: -90 }),
              right: flap('hx-flap-b3', 0.7, 'temp-sideflap', { folded: -90 }),
              top: node('hx-4', 0.9, {
                folded: -60,
                attachments: {
                  left: flap('hx-flap-t4', 0.7, 'temp-sideflap', { folded: -90 }),
                  right: flap('hx-flap-b4', 0.7, 'temp-sideflap', { folded: -90 }),
                  top: node('hx-5', 0.9, {
                    folded: -60,
                    attachments: {
                      left: flap('hx-flap-t5', 0.7, 'temp-sideflap', { folded: -90 }),
                      right: flap('hx-flap-b5', 0.7, 'temp-sideflap', { folded: -90 }),
                      top: node('hx-6', 0.9, {
                        folded: -60,
                        attachments: {
                          left: flap('hx-flap-t6', 0.7, 'temp-sideflap', { folded: -90 }),
                          right: flap('hx-flap-b6', 0.7, 'temp-sideflap', { folded: -90 }),
                          top: flap('hx-gum', 0.25, 'temp-gum', { folded: -60 }),
                        },
                      }),
                    },
                  }),
                },
              }),
            },
          }),
        },
      }),
    }),
  },
];
