'use strict';
// Accept only exact label and canonical URL pairs. No automatic NC/ND fallback.
const licenses = new Map([
  ['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
  ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
  ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'],
  ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/']
]);
module.exports = photo => Boolean(photo && licenses.has(photo.license) &&
  licenses.get(photo.license) === photo.licenseUrl);
