'use strict';
/* Single source of truth for the version. Bump here AND in the ?v= of index.html (cache busting); see docs/CHANGELOG.md */
const APP_VERSION = '1.08';
(function () { const el = document.getElementById('appVer'); if (el) el.textContent = 'v' + APP_VERSION; })();
