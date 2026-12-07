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
  holes?: BoxNode['holes'];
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
  ...(o.holes ? { holes: o.holes } : {}),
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
    id: 'temp-trapezoid',
    name: 'Tapered Wall',
    path: [
      { type: 'M', x: -0.5, y: 0 },
      { type: 'L', x: 0.5, y: 0 },
      { type: 'L', x: 0.62, y: 1 },
      { type: 'L', x: -0.62, y: 1 },
      { type: 'L', x: -0.5, y: 0 },
    ],
  } as ShapeTemplate,
  {
    id: 'temp-slope',
    name: 'Sloped Side',
    path: [
      { type: 'M', x: -0.5, y: 0 },
      { type: 'L', x: 0.5, y: 0 },
      { type: 'L', x: 0.5, y: 0.36 },
      { type: 'L', x: -0.5, y: 1 },
      { type: 'L', x: -0.5, y: 0 },
    ],
  } as ShapeTemplate,
  {
    id: 'temp-rtri',
    name: 'Right Triangle Side',
    path: [
      { type: 'M', x: -0.5, y: 0 },
      { type: 'L', x: 0.5, y: 0 },
      { type: 'L', x: -0.5, y: 1 },
      { type: 'L', x: -0.5, y: 0 },
    ],
  } as ShapeTemplate,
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
  {
    id: 'box-hanger',
    name: 'Hanger Box (Crimp Top)',
    description: 'Retail box with a hang tab above the top closure for peg hooks. Used for small hardware, cosmetics and accessories.',
    rootNode: root('hg-back', 1.2, 1.8, [0, 0, 0], {
      left: node('hg-left', 0.6, {
        attachments: {
          right: flap('hg-flap-tl', 0.4, 'temp-sideflap'),
          left: flap('hg-flap-bl', 0.4, 'temp-sideflap'),
        },
      }),
      right: node('hg-right', 0.6, {
        attachments: {
          left: flap('hg-flap-tr', 0.4, 'temp-sideflap'),
          right: flap('hg-flap-br', 0.4, 'temp-sideflap'),
          top: node('hg-front', 1.2, {
            attachments: {
              top: flap('hg-gum', 0.3, 'temp-gum', { animStart: 0.3, animEnd: 0.55 }),
            },
          }),
        },
      }),
      top: node('hg-top', 0.6, {
        animStart: 0.65,
        animEnd: 0.85,
        attachments: {
          top: {
            ...flap('hg-hang-tab', 0.7, 'temp-rounded', { folded: 90, animStart: 0.85, animEnd: 1 }),
            holes: [{ id: 'hg-hole', type: 'euro-hole', x: 0, y: 0.1, width: 0.5, height: 0.25 }],
          },
        },
      }),
      bottom: node('hg-bottom', 0.6, {
        animStart: 0.65,
        animEnd: 0.85,
        attachments: {
          top: flap('hg-tuck-b', 0.4, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
        },
      }),
    }),
  },
  {
    id: 'box-pizza',
    name: 'Pizza Box (FEFCO 0427)',
    description: 'One-piece folder with corner-locking front and back walls, hinged lid and lid tuck. Used for pizza, bakery and flat food.',
    rootNode: root('pz-base', 2.2, 2.2, [90, 0, 0], {
      left: node('pz-wall-l', 0.5, { animStart: 0, animEnd: 0.35 }),
      right: node('pz-wall-r', 0.5, { animStart: 0, animEnd: 0.35 }),
      bottom: node('pz-wall-f', 0.5, {
        animStart: 0.35,
        animEnd: 0.6,
        attachments: {
          left: flap('pz-lock-fl', 0.5, 'temp-tablock', { animStart: 0.6, animEnd: 0.75 }),
          right: flap('pz-lock-fr', 0.5, 'temp-tablock', { animStart: 0.6, animEnd: 0.75 }),
        },
      }),
      top: node('pz-wall-b', 0.5, {
        animStart: 0.35,
        animEnd: 0.6,
        attachments: {
          left: flap('pz-lock-bl', 0.5, 'temp-tablock', { animStart: 0.6, animEnd: 0.75 }),
          right: flap('pz-lock-br', 0.5, 'temp-tablock', { animStart: 0.6, animEnd: 0.75 }),
          top: node('pz-lid', 2.2, {
            animStart: 0.6,
            animEnd: 0.85,
            attachments: {
              top: flap('pz-lid-tuck', 0.5, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
            },
          }),
        },
      }),
    }),
  },
  {
    id: 'box-magnetic',
    name: 'Magnetic Closure Box',
    description: 'Rigid book-style box: base tray, hinged lid with deep walls and a magnetic closure flap. Used for premium gifts and kits.',
    rootNode: root('mg-base', 2.2, 1.8, [90, 0, 0], {
      left: node('mg-wall-l', 0.8, { animStart: 0, animEnd: 0.3 }),
      right: node('mg-wall-r', 0.8, { animStart: 0, animEnd: 0.3 }),
      bottom: node('mg-wall-f', 0.8, { animStart: 0, animEnd: 0.3 }),
      top: node('mg-wall-b', 0.8, {
        animStart: 0,
        animEnd: 0.3,
        attachments: {
          top: node('mg-lid', 1.8, {
            animStart: 0.4,
            animEnd: 0.7,
            attachments: {
              left: node('mg-lid-wall-l', 0.8, { animStart: 0.7, animEnd: 0.85 }),
              right: node('mg-lid-wall-r', 0.8, { animStart: 0.7, animEnd: 0.85 }),
              top: node('mg-lid-wall-f', 0.8, {
                animStart: 0.7,
                animEnd: 0.85,
                attachments: {
                  top: flap('mg-magnet-flap', 0.6, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
                },
              }),
            },
          }),
        },
      }),
    }),
  },
  {
    id: 'box-triangle',
    name: 'Triangular Prism Box',
    description: 'Three-sided tube with triangular end flaps. A specialty shape for chocolates, gifts and promo packs.',
    rootNode: root('tr-1', 1.2, 1.8, [0, 0, 0], {
      top: flap('tr-flap-t1', 0.6, 'temp-triangle', { folded: -90 }),
      bottom: flap('tr-flap-b1', 0.6, 'temp-triangle', { folded: -90 }),
      right: node('tr-2', 1.2, {
        folded: -120,
        attachments: {
          top: node('tr-3', 1.2, {
            folded: -120,
            attachments: {
              top: flap('tr-gum', 0.25, 'temp-gum', { folded: -120 }),
            },
          }),
        },
      }),
    }),
  },
  {
    id: 'box-pyramid',
    name: 'Pyramid Box',
    description: 'Square base with four triangular faces that meet at the apex. A specialty gift and promo shape.',
    rootNode: root('py-base', 1.4, 1.4, [90, 0, 0], {
      top: flap('py-face-b', 1.2, 'temp-triangle', { folded: -126, animStart: 0, animEnd: 0.6 }),
      bottom: flap('py-face-f', 1.2, 'temp-triangle', { folded: -126, animStart: 0, animEnd: 0.6 }),
      left: flap('py-face-l', 1.2, 'temp-triangle', { folded: -126, animStart: 0, animEnd: 0.6 }),
      right: flap('py-face-r', 1.2, 'temp-triangle', { folded: -126, animStart: 0, animEnd: 0.6 }),
    }),
  },
  {
    id: 'box-takeaway',
    name: 'Takeaway Box (Tapered)',
    description: 'Food takeaway pail with outward-sloping walls and tab-lock closing flaps. Used for noodles, rice and street food.',
    rootNode: root('tk-base', 1.6, 1.1, [90, 0, 0], {
      left: flap('tk-wall-l', 1, 'temp-trapezoid', { folded: -105, animStart: 0, animEnd: 0.4 }),
      right: flap('tk-wall-r', 1, 'temp-trapezoid', { folded: -105, animStart: 0, animEnd: 0.4 }),
      bottom: {
        ...flap('tk-wall-f', 1, 'temp-trapezoid', { folded: -105, animStart: 0, animEnd: 0.4 }),
        attachments: {
          top: flap('tk-close-f', 0.55, 'temp-tablock', { folded: -75, animStart: 0.6, animEnd: 0.85 }),
        },
      },
      top: {
        ...flap('tk-wall-b', 1, 'temp-trapezoid', { folded: -105, animStart: 0, animEnd: 0.4 }),
        attachments: {
          top: flap('tk-close-b', 0.55, 'temp-tablock', { folded: -75, animStart: 0.6, animEnd: 0.85 }),
        },
      },
    }),
  },
  {
    id: 'box-envelope',
    name: 'Envelope Mailer',
    description: 'Flat envelope-style mailer: body panel with two side flaps, a bottom flap and a closing top flap. Used for documents, apparel and flat items.',
    rootNode: root('en-body', 2.2, 1.4, [90, 0, 0], {
      left: flap('en-side-l', 0.9, 'temp-sideflap', { folded: -166, animStart: 0, animEnd: 0.35 }),
      right: flap('en-side-r', 0.9, 'temp-sideflap', { folded: -166, animStart: 0, animEnd: 0.35 }),
      bottom: flap('en-bottom', 1, 'temp-tuck', { folded: -171, animStart: 0.35, animEnd: 0.65 }),
      top: flap('en-closing', 1, 'temp-triangle', { folded: -176, animStart: 0.65, animEnd: 1 }),
    }),
  },
  {
    id: 'box-window',
    name: 'Window Box',
    description: 'Tuck box with a rectangular window cut in the front panel so the product shows through. Used for food, toys and cosmetics.',
    rootNode: root('wb-back', 1.5, 2, [0, 0, 0], {
      left: node('wb-left', 1, {
        attachments: {
          right: flap('wb-flap-tl', 0.5, 'temp-sideflap'),
          left: flap('wb-flap-bl', 0.5, 'temp-sideflap'),
        },
      }),
      right: node('wb-right', 1, {
        attachments: {
          left: flap('wb-flap-tr', 0.5, 'temp-sideflap'),
          right: flap('wb-flap-br', 0.5, 'temp-sideflap'),
          top: node('wb-front', 1.5, {
            holes: [{ id: 'wb-window', type: 'rectangle', x: 0, y: 0.5, width: 0.9, height: 0.9, radius: 0.08 }],
            attachments: {
              top: flap('wb-gum', 0.3, 'temp-gum', { animStart: 0.3, animEnd: 0.55 }),
              right: node('wb-bottom', 1, {
                animStart: 0.65,
                animEnd: 0.85,
                attachments: {
                  top: flap('wb-tuck-b', 0.5, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
                },
              }),
            },
          }),
        },
      }),
      top: node('wb-top', 1, {
        animStart: 0.65,
        animEnd: 0.85,
        attachments: {
          top: flap('wb-tuck-t', 0.5, 'temp-tuck', { animStart: 0.85, animEnd: 1 }),
        },
      }),
    }),
  },
  {
    id: 'box-doublewall',
    name: 'Double-Wall Tray',
    description: 'Tray whose four walls fold over on themselves for a reinforced rim. Used for heavy items, produce and display trays.',
    rootNode: root('dw-base', 1.6, 1.1, [90, 0, 0], {
      left: node('dw-wall-l', 0.6, {
        animStart: 0, animEnd: 0.35,
        attachments: { top: node('dw-in-l', 0.6, { folded: -178, animStart: 0.4, animEnd: 0.7 }) },
      }),
      right: node('dw-wall-r', 0.6, {
        animStart: 0, animEnd: 0.35,
        attachments: { top: node('dw-in-r', 0.6, { folded: -178, animStart: 0.4, animEnd: 0.7 }) },
      }),
      top: node('dw-wall-b', 0.6, {
        animStart: 0, animEnd: 0.35,
        attachments: { top: node('dw-in-b', 0.6, { folded: -178, animStart: 0.4, animEnd: 0.7 }) },
      }),
      bottom: node('dw-wall-f', 0.6, {
        animStart: 0, animEnd: 0.35,
        attachments: { top: node('dw-in-f', 0.6, { folded: -178, animStart: 0.4, animEnd: 0.7 }) },
      }),
    }),
  },
  {
    id: 'box-carrier',
    name: 'Handle Carrier Tray',
    description: 'Open carry tray with tall end panels and a hand hole. Used for bottles, plants, takeaway drinks and gift hampers.',
    rootNode: root('cr-base', 1.6, 1.1, [90, 0, 0], {
      left: node('cr-end-l', 0.8, {
        animStart: 0, animEnd: 0.4,
        attachments: { top: node('cr-handle-l', 0.7, { folded: 0, animStart: 0.4, animEnd: 0.5, holes: [{ id: 'cr-hole-l', type: 'euro-hole', x: 0, y: 0.3, width: 0.6, height: 0.2 }] }) },
      }),
      right: node('cr-end-r', 0.8, {
        animStart: 0, animEnd: 0.4,
        attachments: { top: node('cr-handle-r', 0.7, { folded: 0, animStart: 0.4, animEnd: 0.5, holes: [{ id: 'cr-hole-r', type: 'euro-hole', x: 0, y: 0.3, width: 0.6, height: 0.2 }] }) },
      }),
      top: node('cr-side-b', 0.5, { animStart: 0, animEnd: 0.4 }),
      bottom: node('cr-side-f', 0.5, { animStart: 0, animEnd: 0.4 }),
    }),
  },
  {
    id: 'box-scoop',
    name: 'Fries Scoop Carton',
    description: 'Open scoop carton with a tall back and a low sloped front. Used for fries, snacks and street food.',
    rootNode: root('sc-base', 1.6, 1.1, [90, 0, 0], {
      left: flap('sc-side-l', 1.4, 'temp-slope', { flipped: true, folded: -90, animStart: 0.35, animEnd: 0.7 }),
      right: flap('sc-side-r', 1.4, 'temp-slope', { flipped: true, folded: -90, animStart: 0.35, animEnd: 0.7 }),
      top: node('sc-back', 1.4, { animStart: 0, animEnd: 0.35 }),
      bottom: node('sc-front', 0.5, { animStart: 0, animEnd: 0.35 }),
    }),
  },
  {
    id: 'box-wedge',
    name: 'Wedge Carton (Sandwich / Slice)',
    description: 'Triangular wedge carton with a sloped lid and open triangle sides. Used for sandwiches, pizza and cake slices.',
    rootNode: root('wd-base', 1.6, 1.1, [90, 0, 0], {
      left: flap('wd-side-l', 1, 'temp-rtri', { flipped: true, folded: -90, animStart: 0.35, animEnd: 0.7 }),
      right: flap('wd-side-r', 1, 'temp-rtri', { flipped: true, folded: -90, animStart: 0.35, animEnd: 0.7 }),
      top: node('wd-back', 1, {
        animStart: 0, animEnd: 0.35,
        attachments: { top: node('wd-slope', 1.49, { folded: -132, animStart: 0.5, animEnd: 1 }) },
      }),
    }),
  },
  {
    id: 'box-tent',
    name: 'Table Tent Display',
    description: 'A-frame table tent: two leaning panels over a flat base tab. Used for menus, promotions and counter signs.',
    rootNode: root('tt-base', 1.8, 0.6, [90, 0, 0], {
      top: node('tt-front', 1.2, {
        folded: -115, animStart: 0, animEnd: 0.5,
        attachments: { top: node('tt-back', 1.2, { folded: -130, animStart: 0.5, animEnd: 1 }) },
      }),
    }),
  },
];
