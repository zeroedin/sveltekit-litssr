// Side-effect imports that register the Red Hat Design System custom elements.
// Imported by the client plugin (after hydration support) and by the server
// register module (after the DOM shim is installed).
// Imported first: rh-icon's SSR entry installs pfe-core's DOM shim, which
// re-creates the global customElements registry. It must run before every
// other element import or earlier registrations are lost.
import '@rhds/elements/rh-icon/rh-icon.js';
import '@rhds/elements/rh-accordion/rh-accordion.js';
import '@rhds/elements/rh-accordion/rh-accordion-header.js';
import '@rhds/elements/rh-accordion/rh-accordion-panel.js';
import '@rhds/elements/rh-alert/rh-alert.js';
import '@rhds/elements/rh-announcement/rh-announcement.js';
import '@rhds/elements/rh-audio-player/rh-audio-player.js';
import '@rhds/elements/rh-audio-player/rh-audio-player-about.js';
import '@rhds/elements/rh-audio-player/rh-audio-player-subscribe.js';
import '@rhds/elements/rh-audio-player/rh-transcript.js';
import '@rhds/elements/rh-audio-player/rh-cue.js';
import '@rhds/elements/rh-avatar/rh-avatar.js';
import '@rhds/elements/rh-back-to-top/rh-back-to-top.js';
import '@rhds/elements/rh-badge/rh-badge.js';
import '@rhds/elements/rh-blockquote/rh-blockquote.js';
import '@rhds/elements/rh-breadcrumb/rh-breadcrumb.js';
import '@rhds/elements/rh-button/rh-button.js';
import '@rhds/elements/rh-button-group/rh-button-group.js';
import '@rhds/elements/rh-card/rh-card.js';
import '@rhds/elements/rh-chip/rh-chip.js';
import '@rhds/elements/rh-chip/rh-chip-group.js';
import '@rhds/elements/rh-code-block/rh-code-block.js';
import '@rhds/elements/rh-cta/rh-cta.js';
import '@rhds/elements/rh-dialog/rh-dialog.js';
import '@rhds/elements/rh-disclosure/rh-disclosure.js';
import '@rhds/elements/rh-footer/rh-footer.js';
import '@rhds/elements/rh-footer/rh-footer-universal.js';
import '@rhds/elements/rh-footer/rh-footer-copyright.js';
import '@rhds/elements/rh-footer/rh-footer-block.js';
import '@rhds/elements/rh-footer/rh-footer-links.js';
import '@rhds/elements/rh-footer/rh-footer-social-link.js';
import '@rhds/elements/rh-health-index/rh-health-index.js';
import '@rhds/elements/rh-jump-links/rh-jump-links.js';
import '@rhds/elements/rh-jump-links/rh-jump-link.js';
import '@rhds/elements/rh-jump-links/rh-jump-links-list.js';
import '@rhds/elements/rh-menu/rh-menu.js';
import '@rhds/elements/rh-menu/rh-menu-item.js';
import '@rhds/elements/rh-menu/rh-menu-item-group.js';
import '@rhds/elements/rh-menu-dropdown/rh-menu-dropdown.js';
import '@rhds/elements/rh-navigation-link/rh-navigation-link.js';
import '@rhds/elements/rh-navigation-primary/rh-navigation-primary.js';
import '@rhds/elements/rh-navigation-primary/rh-navigation-primary-item.js';
import '@rhds/elements/rh-navigation-secondary/rh-navigation-secondary.js';
import '@rhds/elements/rh-pagination/rh-pagination.js';
import '@rhds/elements/rh-progress-stepper/rh-progress-stepper.js';
import '@rhds/elements/rh-progress-stepper/rh-progress-step.js';
import '@rhds/elements/rh-readtime/rh-readtime.js';
import '@rhds/elements/rh-scheme-toggle/rh-scheme-toggle.js';
import '@rhds/elements/rh-select/rh-select.js';
import '@rhds/elements/rh-select/rh-option.js';
import '@rhds/elements/rh-site-status/rh-site-status.js';
import '@rhds/elements/rh-skeleton/rh-skeleton.js';
import '@rhds/elements/rh-skip-link/rh-skip-link.js';
import '@rhds/elements/rh-spinner/rh-spinner.js';
import '@rhds/elements/rh-stat/rh-stat.js';
import '@rhds/elements/rh-subnav/rh-subnav.js';
import '@rhds/elements/rh-surface/rh-surface.js';
import '@rhds/elements/rh-switch/rh-switch.js';
import '@rhds/elements/rh-table/rh-table.js';
import '@rhds/elements/rh-tabs/rh-tabs.js';
import '@rhds/elements/rh-tabs/rh-tab.js';
import '@rhds/elements/rh-tabs/rh-tab-panel.js';
import '@rhds/elements/rh-tag/rh-tag.js';
import '@rhds/elements/rh-tile/rh-tile.js';
import '@rhds/elements/rh-tile/rh-tile-group.js';
import '@rhds/elements/rh-timestamp/rh-timestamp.js';
import '@rhds/elements/rh-tooltip/rh-tooltip.js';
import '@rhds/elements/rh-video-embed/rh-video-embed.js';

// Marker so bundlers cannot tree-shake this side-effect-only module.
export const RHDS_ELEMENTS_REGISTERED = true;
