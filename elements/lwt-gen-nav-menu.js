(function () {
  'use strict';

  if (!window.LWT || !window.LWT.Element) {
    throw new Error('lwt-gen-nav-menu.js requires lwt-core.js to be loaded first.');
  }

  var TEMPLATE =
    '<div class="bar" part="bar">' +
    '  <button type="button" class="hamburger" part="hamburger" aria-label="Toggle menu" aria-expanded="false">' +
    '    <span class="hb-line" part="hamburger-line"></span>' +
    '    <span class="hb-line" part="hamburger-line"></span>' +
    '    <span class="hb-line" part="hamburger-line"></span>' +
    '  </button>' +
    '  <div class="panel" part="panel">' +
    '    <ul class="list" part="list"><slot></slot></ul>' +
    '  </div>' +
    '</div>' +
    '<div class="backdrop" part="backdrop"></div>';

  var CSS = `
    :host { display: block; font-family: inherit; }
    :host([hidden]) { display: none; }
    .bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: transparent;
      position: relative;
    }
    :where(:host([sticky]) .bar) { position: sticky; top: 0; z-index: var(--nav-menu-z, 100); }
    .list {
      display: flex;
      flex-direction: row;
      flex-wrap: nowrap;
      align-items: center;
      list-style: none;
      margin: 0;
      padding: 0;
      gap: var(--nav-menu-gap, var(--gap, 0.15rem));
      background: transparent;
      width: 100%;
    }
    :where(:host([orientation="vertical"]) .list) { flex-direction: column; align-items: stretch; }
    .panel { flex: 1; min-width: 0; overflow: visible; }
    .hamburger {
      display: none;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 5px;
      width: 2.25rem;
      height: 2.25rem;
      flex-shrink: 0;
      border: none;
      background: none;
      cursor: pointer;
      padding: 0;
      border-radius: var(--nav-item-radius, var(--border-radius, 6px));
    }
    .hamburger:hover { background: var(--nav-item-hover-bg, var(--color-surface-alt, rgba(0,0,0,0.05))); }
    .hamburger:focus-visible {
      outline: 2px solid var(--nav-focus-color, var(--focus-color, #2563eb));
      outline-offset: 2px;
    }
    .hb-line {
      display: block;
      width: 20px;
      height: 2px;
      border-radius: 2px;
      background: var(--nav-hamburger-color, var(--color-text, currentColor));
      transition: transform 160ms ease, opacity 160ms ease;
    }
    :host([mobile]) .hamburger { display: inline-flex; }
    :host([data-mobile-open]) .hb-line:nth-child(1) { transform: translateY(7px) rotate(45deg); }
    :host([data-mobile-open]) .hb-line:nth-child(2) { opacity: 0; }
    :host([data-mobile-open]) .hb-line:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
    :host([mobile]) .bar { flex-wrap: wrap; position: relative; }
    :host([mobile]) .panel { position: static; flex-basis: 100%; order: 2; }
    :host([mobile]) .list {
      display: none;
      flex-direction: column;
      align-items: stretch;
      position: absolute;
      top: 100%;
      right: 0;
      z-index: var(--nav-menu-z, 100);
      min-width: var(--nav-dropdown-min-width, 200px);
      max-width: var(--nav-dropdown-max-width, 90vw);
      background: var(--nav-dropdown-bg, var(--color-surface, #fff));
      border: var(--nav-dropdown-border, var(--border, 1px solid #e5e7eb));
      border-radius: var(--nav-dropdown-radius, var(--border-radius, 8px));
      box-shadow: 0 10px 25px var(--nav-dropdown-shadow, var(--color-shadow, rgba(0,0,0,0.15)));
      padding: var(--nav-dropdown-padding, var(--padding, 0.5rem));
      margin-top: 0.25rem;
    }
    :host([mobile][data-mobile-open]) .list { display: flex; }

    /* ---- phone: full-screen panel below the bar ---- */
    :host([phone]) .list {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      min-width: 100%;
      max-width: 100%;
      border-radius: 0;
      margin-top: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      border-left: none;
      border-right: none;
      border-bottom: none;
    }
    .backdrop {
      display: none;
      position: fixed;
      inset: 0;
      z-index: calc(var(--nav-menu-z, 100) - 1);
      background: var(--nav-backdrop-bg, rgba(0,0,0,0.3));
    }
    :host([phone][data-mobile-open]) .backdrop { display: block; }
  `;

  class LWTNavMenu extends window.LWT.Element {
    static get observedAttributes() {
      return ['orientation', 'breakpoint', 'phone-breakpoint', 'label', 'aria-label'];
    }

    constructor() {
      super();
      this._mobile = false;
      this._phone = false;
      this._mobileOpen = false;
      this._initialized = false;
      this._resizeObserver = null;

      this._handleHamburgerClick = this._handleHamburgerClick.bind(this);
      this._handleChildOpen = this._handleChildOpen.bind(this);
      this._handleSelect = this._handleSelect.bind(this);
      this._handleDocMousedown = this._handleDocMousedown.bind(this);
      this._handleKeydown = this._handleKeydown.bind(this);
      this._handleResize = this._handleResize.bind(this);
      this._handleWindowResize = this._handleResize; // same handler, viewport-based
      this._handleBackdropClick = this._handleBackdropClick.bind(this);
    }

    connectedCallback() {
      super.connectedCallback(); // builds shadow via render()

      if (!this.hasAttribute('role')) this.setAttribute('role', 'navigation');
      // A page can have several navigation landmarks; each needs a name.
      if (!this._devAttr('aria-label') && !this._devAttr('aria-labelledby')) {
        this._setAutoAttr('aria-label', this._a11yName([this._strAttr('label', '')], 'Main',
          'Add a label attribute (e.g. label="Main" or label="Footer")'));
      }

      this.addEventListener('lwt-navopen', this._handleChildOpen);
      this.addEventListener('lwt-select', this._handleSelect);
      this.addEventListener('keydown', this._handleKeydown);
      document.addEventListener('mousedown', this._handleDocMousedown);

      if (!this._initialized) {
        this._initialized = true;
        // Synchronous initial check so a narrow embed doesn't flash desktop
        // layout before the (async) ResizeObserver callback fires.
        var initW = this._measureWidth();
        this._applyMobileState(initW < this._breakpointPx());
        this._applyPhoneState(initW < this._phoneBreakpointPx());
        // Deferred re-sync: the parser fires our connectedCallback as
        // soon as the <lwtg-nav-menu> open tag is seen, BEFORE any child
        // <lwtg-nav-item>s have been appended. Re-propagate on the next
        // microtask so the initial orientation/mobile state actually
        // reaches every top-level item. Later child additions are picked
        // up by the mutation observer below.
        var self = this;
        Promise.resolve().then(function () {
          self._syncOrientation();
          self._propagateMobile();
        });
        if (typeof MutationObserver === 'function') {
          this._childObserver = new MutationObserver(function () {
            self._syncOrientation();
            self._propagateMobile();
          });
          this._childObserver.observe(this, { childList: true, subtree: true });
        }
      }

      // Listen on the window so viewport resizes (browser resize, device
      // rotation) always trigger a breakpoint re-check even if the element's
      // own dimensions don't change relative to its container.
      window.addEventListener('resize', this._handleWindowResize);
      if (typeof ResizeObserver === 'function') {
        this._resizeObserver = new ResizeObserver(this._handleResize);
        this._resizeObserver.observe(this);
      }
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      this.removeEventListener('lwt-navopen', this._handleChildOpen);
      this.removeEventListener('lwt-select', this._handleSelect);
      this.removeEventListener('keydown', this._handleKeydown);
      document.removeEventListener('mousedown', this._handleDocMousedown);
      window.removeEventListener('resize', this._handleWindowResize);
      if (this._resizeObserver) this._resizeObserver.disconnect();
      if (this._childObserver) this._childObserver.disconnect();
    }

    // 'orientation'/'breakpoint' changes are handled entirely by directly
    // syncing child attributes / re-measuring below -- no shadow rebuild
    // needed (the menu's own layout reacts to the attribute purely via
    // CSS attribute selectors), matching lwt-gen-tabs.js's precedent of
    // overriding this without calling super or this.render().
    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue) return;
      if (name === 'orientation') this._syncOrientation();
      else if (name === 'label' && this._autoAttrs && !this._devAttr('aria-label')) {
        this._setAutoAttr('aria-label', this._strAttr('label', '') || 'Main');
      }
      else if ((name === 'breakpoint' || name === 'phone-breakpoint') && this._initialized) {
        var w = this._measureWidth();
        this._applyMobileState(w < this._breakpointPx());
        this._applyPhoneState(w < this._phoneBreakpointPx());
      }
    }

    render() {
      this._renderShadow(TEMPLATE, CSS);
      this._hamburgerBtn = this._root.querySelector('.hamburger');
      this._panelEl = this._root.querySelector('.panel');
      this._listEl = this._root.querySelector('.list');
      this._backdropEl = this._root.querySelector('.backdrop');
      this._hamburgerBtn.addEventListener('click', this._handleHamburgerClick);
      this._backdropEl.addEventListener('click', this._handleBackdropClick);
      var panelId = window.LWT.a11y.uid('lwt-nav-panel');
      this._panelEl.id = panelId;
      this._hamburgerBtn.setAttribute('aria-controls', panelId);
      // The <ul> holds slotted <lwtg-nav-item>s, which take role="listitem".
      this._listEl.setAttribute('role', 'list');
      this._applyMobileOpenState();
    }

    closeAll() {
      this._directItemChildren().forEach(function (item) {
        if (typeof item.close === 'function') item.close();
      });
    }

    // ---- structure helpers ----

    _directItemChildren() {
      return Array.prototype.filter.call(this.children, function (c) {
        return c.tagName === 'LWTG-NAV-ITEM';
      });
    }

    _syncOrientation() {
      var orientation = this._strAttr('orientation', 'horizontal');
      this._directItemChildren().forEach(function (item) {
        item.setAttribute('orientation', orientation);
      });
    }

    // ---- responsive breakpoint ----

    _measureWidth() {
      // Use viewport width so the breakpoint reflects the screen size,
      // not the element's container width (which can be narrow even on
      // a wide screen, e.g. a nav inside a flex header beside a logo).
      return window.innerWidth || document.documentElement.clientWidth || 0;
    }

    _breakpointPx() {
      var v = parseFloat(this._strAttr('breakpoint', '880'));
      return isNaN(v) ? 880 : v;
    }

    _phoneBreakpointPx() {
      var v = parseFloat(this._strAttr('phone-breakpoint', '576'));
      return isNaN(v) ? 576 : v;
    }

    _handleResize() {
      var w = this._measureWidth();
      this._applyMobileState(w < this._breakpointPx());
      this._applyPhoneState(w < this._phoneBreakpointPx());
    }

    _applyMobileState(isMobile) {
      if (this._mobile === isMobile) return;
      this._mobile = isMobile;
      this.toggleAttribute('mobile', isMobile);
      if (!isMobile) {
        // Leaving mobile: collapse the off-canvas panel and any open
        // dropdowns so re-entering mobile later starts from a clean state.
        this._mobileOpen = false;
        this._applyMobileOpenState();
        this.closeAll();
      }
      this._propagateMobile();
    }

    _applyPhoneState(isPhone) {
      if (this._phone === isPhone) return;
      this._phone = isPhone;
      this.toggleAttribute('phone', isPhone);
      // If phone panel is open, recalculate position.
      if (isPhone && this._mobileOpen) {
        var self = this;
        requestAnimationFrame(function () { self._positionMobilePanel(); });
      }
    }

    _propagateMobile() {
      var mobile = this._mobile;
      this.querySelectorAll('lwtg-nav-item').forEach(function (item) {
        item.toggleAttribute('mobile', mobile);
      });
    }

    // ---- mobile hamburger panel ----

    _handleHamburgerClick() {
      this._mobileOpen = !this._mobileOpen;
      this._applyMobileOpenState();
      if (!this._mobileOpen) this.closeAll();
    }

    _applyMobileOpenState() {
      if (!this._hamburgerBtn) return;
      this.toggleAttribute('data-mobile-open', this._mobileOpen);
      this._hamburgerBtn.setAttribute('aria-expanded', this._mobileOpen ? 'true' : 'false');
      if (this._mobileOpen && this._listEl) {
        // Defer so the list is visible and has layout before measuring.
        var self = this;
        requestAnimationFrame(function () { self._positionMobilePanel(); });
      }
    }

    /** Reposition the mobile dropdown if it overflows the viewport edges. */
    _positionMobilePanel() {
      var el = this._listEl;
      if (!el) return;

      // Phone mode: position the fixed panel just below the bar.
      if (this._phone) {
        var barRect = this._root.querySelector('.bar').getBoundingClientRect();
        el.style.top = Math.round(barRect.bottom) + 'px';
        el.style.left = ''; el.style.right = '';
        return;
      }

      // Tablet popup mode: edge-detect left/right overflow.
      el.style.left = ''; el.style.right = '';
      var rect = el.getBoundingClientRect();
      var vpW = window.innerWidth;
      var margin = 4;
      if (rect.right > vpW - margin) {
        el.style.right = '0';
        el.style.left = 'auto';
      }
      var r2 = el.getBoundingClientRect();
      if (r2.left < margin) {
        el.style.left = '0';
        el.style.right = 'auto';
      }
    }

    _handleBackdropClick() {
      if (this._mobileOpen) {
        this._mobileOpen = false;
        this._applyMobileOpenState();
        this.closeAll();
      }
    }

    // ---- coordination ----

    _handleChildOpen(event) {
      if (!event.target || event.target.parentElement !== this) return;
      var opened = event.target;
      this._directItemChildren().forEach(function (item) {
        if (item !== opened && typeof item.close === 'function') item.close();
      });
    }

    _handleSelect(event) {
      // lwt-select is also emitted by form controls (lwtf-select, lwtf-input
      // comboboxes) and tabs that may live inside a menu -- ignore those.
      if (!event || !event.target || event.target.tagName !== 'LWTG-NAV-ITEM') return;
      // A leaf item was picked -- if we're showing the mobile off-canvas
      // panel, collapse it (common expectation: picking a link closes
      // the mobile nav rather than leaving it open behind the new page).
      if (this._mobile && this._mobileOpen) {
        this._mobileOpen = false;
        this._applyMobileOpenState();
        this.closeAll();
      }
    }

    _handleDocMousedown(event) {
      var path = event.composedPath ? event.composedPath() : [];
      if (path.indexOf(this) !== -1) return; // click was inside the menu
      this.closeAll();
      if (this._mobile && this._mobileOpen) {
        this._mobileOpen = false;
        this._applyMobileOpenState();
      }
    }

    _handleKeydown(event) {
      if (event.key !== 'Escape') return;
      this.closeAll();
      if (this._mobile && this._mobileOpen) {
        this._mobileOpen = false;
        this._applyMobileOpenState();
        if (this._hamburgerBtn) this._hamburgerBtn.focus();
      }
    }
  }

  window.LWT.define('lwtg-nav-menu', LWTNavMenu);
})();
