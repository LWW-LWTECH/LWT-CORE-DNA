/* ICON */
(function () {
  'use strict';

  if (!window.LWT || !window.LWT.Element) {
    throw new Error('lwt-icon requires lwt-core.js to be loaded first.');
  }

  let CSS = `
    :host { --text: currentColor; }
    .lwti { display: inline-block; font-family: inherit; }
    :host svg, :host img { display: block !important; width: 100% !important; height: 100% !important; }
  `;
  let TEMPLATE = '';

  class LWTIcon extends window.LWT.Element {
    static get observedAttributes() {
      return ['icon', 'src', 'label', 'aria-label', 'width', 'height'];
    }

    constructor() {
      super();
      this.iconhost = 'https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-ASSETS@refs/heads/main/images/icons';
    }

    connectedCallback() {
      super.connectedCallback();
    }

    async render() {
      this._renderShadow(TEMPLATE, CSS);

      this.width = this._root.host.getAttribute('width') || '24px';
      this.height = this._root.host.getAttribute('height') || '24px';
      this.style.display = 'inline-block';
      this.style.width = this.width;
      this.style.height = this.height;

      // Accessibility: icons are decorative by default (hidden from screen
      // readers) -- the text next to them carries the meaning. Give one a
      // `label` (or aria-label) when the icon alone has to convey something.
      var label = this._hostLabel() || this._strAttr('label', '');
      if (label) {
        this._ensureAttr('role', 'img');
        this._ensureAttr('aria-label', label);
        this._removeAutoAttr('aria-hidden');
      } else {
        this._removeAutoAttr('role');
        this._removeAutoAttr('aria-label');
        this._ensureAttr('aria-hidden', 'true');
      }

      var src = this._root.host.getAttribute('src');
      var name = this._root.host.getAttribute('icon');
      if (!src && !name) {
        this._a11yWarn('icon', 'has no icon or src attribute, so nothing is drawn.');
        return;
      }
      if (src) {
        this.iconurl = null;  // not used for external sources
      } else {
        this.icon = name.split('_');
        this.iconurl = '/' + this.icon.join('/') + '.svg';
      }

      var token = (this._renderToken = (this._renderToken || 0) + 1);
      var svg = src ? await fetchOnce(src).catch(function () { return ''; })
                     : await this.getIconSVG();
      if (token !== this._renderToken) return; // a newer render superseded this one

      // If we have inline SVG, inject it (full CSS control).
      // If src was set but fetch failed (CORS, 404, etc.), fall back
      // to an <img> so the icon still renders.
      if (svg && svg.indexOf('<svg') !== -1) {
        this._root.innerHTML = '<style>' + CSS + '</style>' + svg;
        var svgEl = this._root.querySelector('svg');
        if (svgEl) {
          svgEl.setAttribute('aria-hidden', 'true');
          svgEl.setAttribute('focusable', 'false');
          svgEl.setAttribute('width', '100%');
          svgEl.setAttribute('height', '100%');
          svgEl.style.display = 'block';
        }
      } else if (src) {
        this._root.innerHTML = '<style>' + CSS + '</style>'
          + '<img src="' + src + '" width="100%" height="100%"'
          + ' style="display:block" aria-hidden="true" />';
      }
    }

    async getIconSVG() {
      if (!this.iconurl) return '';
      var remote = this.iconhost + this.iconurl;
      var local = '/icons' + this.iconurl;
      try {
        var text = await fetchOnce(remote);
        if (text && text.indexOf('<svg') !== -1) return text;
      } catch (e) { /* offline or blocked -- fall back to the local copy */ }
      try {
        var localText = await fetchOnce(local);
        return localText && localText.indexOf('<svg') !== -1 ? localText : '';
      } catch (e) {
        return '';
      }
    }

  }

  // One request per icon URL, shared by every <lwtg-icon> on the page.
  var iconCache = {};
  function fetchOnce(url) {
    if (!iconCache[url]) {
      iconCache[url] = fetch(url).then(function (response) {
        if (!response.ok) return '';
        return response.text();
      });
      iconCache[url].catch(function () { delete iconCache[url]; });
    }
    return iconCache[url];
  }

  window.LWT.define('lwtg-icon', LWTIcon);
})();
