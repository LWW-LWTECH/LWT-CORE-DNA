'use strict';
var fs = require('fs'), path = require('path');
var srcDir = path.join(__dirname, 'elements'), outDir = __dirname;
var date = new Date().toISOString();

// ---------------------------------------------------------------------------
// CDN base — every bundle uses this to auto-load lwt-core-dna.js and .css
// ---------------------------------------------------------------------------
var CDN_BASE = 'https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/';

// The loader injected at the top of every bundle.
// It checks whether core JS and CSS are already present; if not it injects
// them from the CDN, waits for core JS to execute, then runs the bundle body.
// If the developer already has the script/link tags on the page, nothing
// extra is loaded — the bundle runs immediately.
var loader = [
  '(function () {',
  '  "use strict";',
  '  var CDN = "' + CDN_BASE + '";',
  '',
  '  function run() {',
  '    // --- bundle body is appended here by the builder ---',
  '  }',
  '',
  '  // Inject CSS if not already present',
  '  if (!document.querySelector(\'link[href*="lwt-core-dna.css"]\')) {',
  '    var link = document.createElement("link");',
  '    link.rel = "stylesheet";',
  '    link.href = CDN + "lwt-core-dna.css";',
  '    document.head.appendChild(link);',
  '  }',
  '',
  '  // If core is already loaded, run immediately',
  '  if (window.LWT && window.LWT.Element) { run(); return; }',
  '',
  '  // Otherwise inject core JS and run once it loads',
  '  if (!document.querySelector(\'script[src*="lwt-core-dna.js"]\')) {',
  '    var s = document.createElement("script");',
  '    s.src = CDN + "lwt-core-dna.js";',
  '    s.onload = run;',
  '    s.onerror = function () {',
  '      console.error("LWT: failed to load lwt-core-dna.js from CDN");',
  '    };',
  '    document.head.appendChild(s);',
  '  } else {',
  '    // Script tag exists but hasn\'t executed yet — wait for it',
  '    var check = setInterval(function () {',
  '      if (window.LWT && window.LWT.Element) {',
  '        clearInterval(check);',
  '        run();',
  '      }',
  '    }, 10);',
  '  }',
  '})();'
].join('\n');

// ---------------------------------------------------------------------------
// Bundle definitions
// ---------------------------------------------------------------------------

var header = '/*!\n * LWT General Elements\n * Developer: Lee W Winter\n * Last Generated: ' + date + '\n * Auto-loads lwt-core-dna.js and lwt-core-dna.css if not already present.\n */\n\n';
compileBundle('lwt-gen-', 'lwt-general.js', header);

var header = '/*!\n * LWT Form Elements\n * Developer: Lee W Winter\n * Last Generated: ' + date + '\n * Auto-loads lwt-core-dna.js and lwt-core-dna.css if not already present.\n */\n\n';
compileBundle('lwt-frm-', 'lwt-forms.js', header);

var header = '/*!\n * LWT Dashboard Elements\n * Developer: Lee W Winter\n * Last Generated: ' + date + '\n * Auto-loads lwt-core-dna.js and lwt-core-dna.css if not already present.\n */\n\n';
compileBundle('lwt-dsh-', 'lwt-dashboard.js', header);

// ---------------------------------------------------------------------------
// Compiler
// ---------------------------------------------------------------------------

function compileBundle(key, filename, header) {
  var files = fs.readdirSync(srcDir).filter(function (f) {
    return new RegExp('^' + key + '.*\\.js$').test(f);
  }).sort();

  if (!files.length) {
    console.error('No ' + key + '-*.js files found in ' + srcDir);
    return;
  }

  // Concatenate all element source files
  var bodyContent = files.map(function (f) {
    var contents = fs.readFileSync(path.join(srcDir, f), 'utf8').replace(/\s+$/, '');
    return '/* ---- ' + f + ' ---- */\n' + contents + '\n';
  }).join('\n');

  // Wrap the element code inside the loader's run() function
  var output = loader.replace(
    '    // --- bundle body is appended here by the builder ---',
    bodyContent.split('\n').map(function (line) {
      return '    ' + line;
    }).join('\n')
  );

  fs.writeFileSync(path.join(outDir, filename), header + output + '\n');
  console.log(filename + ' regenerated from ' + files.length + ' files.');
}
