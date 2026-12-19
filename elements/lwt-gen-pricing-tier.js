(function () {
  'use strict';

  if (!window.LWT || !window.LWT.Element) {
    throw new Error('lwt-gen-pricing-tier.js requires lwt-core.js to be loaded first.');
  }

  var CSS = `
    :host {
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      border: var(--pricing-border, var(--border, 1px solid #e5e7eb));
      border-radius: var(--pricing-radius, var(--border-radius, 12px));
      background: var(--pricing-bg, var(--color-surface, #fff));
      overflow: hidden;
      font-family: inherit;
    }
    :host([featured]) {
      border-color: var(--pricing-featured-border, var(--color-text-strong, #111827));
      box-shadow: var(--pricing-featured-shadow, 0 10px 25px -5px rgba(0,0,0,0.15));
    }
    .badge {
      display: none;
      background: var(--pricing-featured-bg, var(--color-text-strong, #111827));
      color: var(--pricing-featured-color, var(--color-surface, #fff));
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      text-align: center;
      padding: 0.4rem 0;
    }
    :host([featured]) .badge { display: block; }
    .header { padding: var(--pricing-padding, var(--padding, 1.5rem)); }
    .header ::slotted(h1), .header ::slotted(h2), .header ::slotted(h3) { margin: 0 0 0.4rem; font-size: 1.15rem; }
    .header ::slotted(p) {
      margin: 0 0 1.25rem;
      font-size: 0.88rem;
      color: var(--pricing-muted, var(--color-text-muted, #6b7280));
    }
    .price {
      margin: 0 0 1.25rem;
      font-size: 2rem;
      font-weight: 700;
      color: var(--pricing-price-color, var(--color-text-strong, #111827));
    }
    .period {
      display: block;
      font-size: 0.82rem;
      font-weight: 400;
      color: var(--pricing-muted, var(--color-text-muted, #6b7280));
      margin-top: 0.15rem;
    }
    .divider { border-top: var(--pricing-border, var(--border, 1px solid #e5e7eb)); }
    .features {
      list-style: none;
      margin: 0;
      padding: var(--pricing-features-padding, 1.25rem 1.5rem);
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--pricing-features-gap, var(--gap, 0.6rem));
    }
    ::slotted([slot="features"]) {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
      font-size: 0.92rem;
      line-height: 1.4;
    }
    ::slotted([slot="features"])::before {
      content: "\\203A";
      color: var(--pricing-accent, var(--color-text-muted, #6b7280));
      font-weight: 700;
      flex-shrink: 0;
    }
    ::slotted([slot="cta"]) {
      display: flex;
      justify-content: center;
      margin-bottom: 1em;
      width: 100%;
    }
  `;

  class LWTPricingTier extends window.LWT.Element {
    static get observedAttributes() {
      return ['featured', 'badge'];
    }

    render() {
      this._renderShadow(
        '<div class="badge" part="badge"></div>' +
        '<div class="header" part="header">' +
        '<slot></slot>' +
        '<p class="price" part="price"><slot name="price"></slot><span class="period"><slot name="period"></slot></span></p>' +
        '</div>' +
        '<div class="divider" part="divider"></div>' +
        '<ul class="features" part="features"><slot name="features"></slot></ul>' +
        '<div class="cta" part="cta"><slot name="cta"></slot></div>',
        CSS
      );
      this._root.querySelector('.badge').textContent = this._strAttr('badge', 'Recommended');

      // Features render inside a <ul>; anything slotted there that isn't an
      // <li> is given role="listitem" so the list is announced correctly.
      var featureSlot = this._root.querySelector('slot[name="features"]');
      var syncItems = function () {
        featureSlot.assignedElements().forEach(function (el) {
          if (el.tagName !== 'LI' && !el.hasAttribute('role')) el.setAttribute('role', 'listitem');
        });
      };
      featureSlot.addEventListener('slotchange', syncItems);
      syncItems();
    }
  }

  window.LWT.define('lwtg-pricing-tier', LWTPricingTier);
})();
