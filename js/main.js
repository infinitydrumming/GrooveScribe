// ES-module entry point for the Groove Scribe authoring app (index.html).
//
// Historically index.html loaded groove_writer/groove_utils/grooves as classic
// <script> tags and built its dynamic DOM at parse time with document.write()
// against the synchronous globals. Under native ES modules (which are deferred),
// that no longer works, so this module owns the bootstrap: it imports the app,
// re-exposes the public API on window for the inline HTML onclick handlers, and
// builds the same dynamic DOM into placeholder containers after parse.

import { GrooveWriter } from './groove_writer.js';
import { GrooveUtils } from './groove_utils.js';
import { grooves } from './grooves.js';
import { startUpdateChecks } from './updateCheck.js';

// Inline HTML handlers (onclick="myGrooveWriter.…") and other consumers still
// reference these as globals, so expose them on window.
window.GrooveWriter = GrooveWriter;
window.GrooveUtils = GrooveUtils;
window.grooves = grooves;

// A short link to a groove too long to send in an address opens as /?s=<code>
// (Infinity Drumming, 2026; functions/s/[code].js): its groove is fetched and put
// in the page's address before the editor reads it.
async function grooveOfLongLink() {
  const code = new URLSearchParams(window.location.search).get('s');
  if (!code || !/^[0-9A-Za-z]{8,16}$/.test(code)) return;
  try {
    const response = await fetch('/api/link/' + code);
    const link = response.ok ? await response.json() : null;
    if (link && typeof link.search == 'string' && link.search.charAt(0) == '?')
      window.history.replaceState(null, '', window.location.pathname + link.search);
  } catch (error) {
    console.warn('This groove link could not be opened:', error); // offline, most likely
  }
}
await grooveOfLongLink();

const myGrooveWriter = new GrooveWriter();
window.myGrooveWriter = myGrooveWriter;
const utils = myGrooveWriter.myGrooveUtils;

// Conditional stylesheets (previously injected via document.write in <head>).
function addStylesheet(href) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.type = 'text/css';
  link.href = href;
  document.head.appendChild(link);
}
if (utils.grooveDBAuthoring) {
  addStylesheet('css/grooveDB_authoring.css');
}
if (utils.debugMode) {
  addStylesheet('css/groove_debug.css');
}

// Replace a placeholder element with real markup (exact replacement, no wrapper).
function replaceSlot(id, html) {
  const el = document.getElementById(id);
  if (el) el.outerHTML = html;
}
// Fill a container element's contents (matches document.write into that element).
function fillContainer(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

// Conditional left-nav buttons.
if (!utils.grooveDBAuthoring) {
  replaceSlot(
    'viewEditSwitchSlot',
    // (Infinity Drumming, 2026) the views in one menu: Edit, Practice (the music, the counting
    // and the play bar: the old Student view, Mode=view in links) and Scribe Lite
    '<span class="phoneSelectWrap" id="viewSelectWrap" title="Edit the groove, practise it, or open it in Scribe Lite">' +
      '<select id="viewSelect" aria-label="View" autocomplete="off" onchange="myGrooveWriter.setView(this.value);">' +
      '<option value="edit" title="Every tool, to write and change the groove">View: Edit</option>' +
      '<option value="practice" title="Just the music, the counting and the play bar">View: Practice</option>' +
      '<option value="lite" title="This groove in Scribe Lite: big buttons, plain words">View: Lite</option>' +
      '</select></span>'
  );
}
if (utils.is_touch_device()) {
  replaceSlot(
    'advancedEditSlot',
    '<span class="left-button edit-block" id="advancedEditAnchor" ' +
      'title="While on, tapping a note opens its articulations: accent, ghost note, open hi-hat, flam..." ' +
      'onclick="event.preventDefault(); myGrooveWriter.toggleAdvancedEdit()">' +
      '<span class="left-button-content"><span>Articulations</span></span></span>'
  );
  // (Infinity Drumming, 2026) a finger selects notes to copy, as Shift + drag does
  replaceSlot(
    'selectNotesSlot',
    '<span class="left-button edit-block" id="selectNotesAnchor" ' +
      'title="While on, drag over notes to copy them, or tap where to paste them" ' +
      'onclick="event.preventDefault(); myGrooveWriter.toggleSelectNotes()">' +
      '<span class="left-button-content"><span>Select</span></span></span>'
  );
}

// A phone held upright: the toolbar's rows can wrap onto another (a narrow
// screen, larger text), so the page below it follows its real height
// (Infinity Drumming, 2026; see css/infinity_layout.css).
const toolbar = document.getElementById('LeftHandNav');
if (toolbar && typeof ResizeObserver != 'undefined') {
  new ResizeObserver(function () {
    document.documentElement.style.setProperty(
      '--layout-toolbar-auto-h',
      toolbar.offsetHeight + 'px'
    );
  }).observe(toolbar);
}

// Dynamic content regions previously built with document.write.
fillContainer('PermutationOptions', myGrooveWriter.HTMLforPermutationOptions());

let gridHTML = '';
for (let m = 1; m <= myGrooveWriter.numberOfMeasures(); m++) {
  gridHTML += myGrooveWriter.HTMLforStaffContainer(m, (m - 1) * myGrooveWriter.notesPerMeasure());
}
fillContainer('measureContainer', gridHTML);

fillContainer(
  'grooveListWrapper',
  '<div id="myGroovesMenu"></div>' + grooves.getGroovesAsHTML() // My Grooves first, when there are any
);

// Initialize the notes/player once the page has fully loaded (matches the
// original window.onload handler; or now, when it loaded while a long link's
// groove was fetched).
if (document.readyState == 'complete') myGrooveWriter.runsOnPageLoad();
else
  window.addEventListener('load', function () {
    myGrooveWriter.runsOnPageLoad();
  });

// Offer to update when a newer version has gone live (Infinity Drumming, 2026).
startUpdateChecks();
