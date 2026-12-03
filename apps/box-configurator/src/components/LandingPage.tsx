import React from 'react';
import { observer } from 'mobx-react-lite';
import { configStore } from '../store/ConfigStore';
import { StageBackdrop } from './StageBackdrop';
import { BrandPill } from '../stage-ui/BrandPill';
import { ArrowRightIcon } from '../stage-ui/Icons';
import tuckEnd from '../assets/shape-tuck-end.png';
import openTray from '../assets/shape-open-tray.png';
import mailer from '../assets/shape-mailer.png';
import custom from '../assets/shape-custom.png';

const CARD_INFO: Record<string, { category: string; image: string }> = {
  'box-tuck-end': { category: 'TUCK END', image: tuckEnd },
  'box-open-tray': { category: 'OPEN TRAY', image: openTray },
  'box-mailer': { category: 'MAILER BOX', image: mailer },
  'box-custom': { category: 'CUSTOM SETUP', image: custom },
};

export const LandingPage = observer(() => {
  if (!configStore.landingPageOpen) return null;

  return (
    <div className="landing-page">
      <StageBackdrop />
      <div className="landing-shade" />
      <div className="landing-inner stage-ui-root">
        <div className="landing-header">
          <div className="landing-brand"><BrandPill /></div>
          <h1>Select Your Box <span>Template</span></h1>
          <p>Choose one of our premium pre-engineered box designs to start customizing, or start from a blank slate with a custom setup.</p>
        </div>
        <div className="landing-grid">
          {configStore.boxTemplates.map((tpl) => {
            const info = CARD_INFO[tpl.id] ?? CARD_INFO['box-tuck-end'];
            return (
              <div
                key={tpl.id}
                className="landing-card"
                onClick={() => {
                  configStore.loadBoxTemplate(tpl.id);
                  configStore.setLandingPageOpen(false);
                }}
              >
                <div className="landing-card-preview">
                  <img src={info.image} alt={tpl.name} />
                </div>
                <div className="landing-card-content">
                  <div className="landing-card-category">{info.category}</div>
                  <div className="landing-card-title">{tpl.name}</div>
                  <div className="landing-card-desc">{tpl.description}</div>
                </div>
                <button className="landing-card-btn">
                  Select Design <ArrowRightIcon />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
