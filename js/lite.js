// Modified by Infinity Drumming, 2026: Infinity Scribe Lite (a new file). See CHANGES.md.
//
// Infinity Scribe Lite: the simplest way into Infinity Scribe, for someone who'd rather not use
// a computer at all. One page: the music, a big Play button, Slower / Faster, the click and a
// count-in, a bar to loop, and a grid of big boxes to write a groove in (hi-hat, snare, bass
// drum; more drums on a tap). It reads and writes Scribe's own links, so a groove from the full
// editor opens here (playing as written; one Lite can't change plays only) and a groove from
// here opens there.
import { GrooveUtils } from './groove_utils.js';
import { calc_notes_per_measure } from './musicMath.js';
import { isMixedMeter } from './barMeters.js';
import {
  constant_ABC_HH_Normal,
  constant_ABC_HH_Accent,
  constant_ABC_HH_Crash,
  constant_ABC_HH_Ride,
  constant_ABC_HH_Ride_Bell,
  constant_ABC_RD_Accent,
  constant_ABC_SN_Normal,
  constant_ABC_SN_Accent,
  constant_ABC_SN_Ghost,
  constant_ABC_KI_Normal,
  constant_ABC_KI_Splash,
  constant_ABC_KI_SandK,
  constant_ABC_T1_Normal,
  constant_ABC_T1_Accent,
  constant_ABC_T1_Ghost,
  constant_ABC_T4_Normal,
  constant_ABC_T4_Accent,
  constant_ABC_T4_Ghost,
} from './constants.js';

var DEFAULT_GROOVE =
  '?TimeSig=4/4&Div=8&Tempo=80&Measures=1&H=|xxxxxxxx|&S=|--o---o-|&K=|o---o---|';
var KEY = 'infinityScribeLite'; // this device's last groove and settings
var MAX_BARS = 16;
var DIVISIONS = [8, 16, 12]; // the note settings Lite writes

// the rows of boxes: the three drums everyone starts with, and more on a tap
var ROWS = [
  { key: 'crash', name: 'Crash', more: true, mark: '✱' },
  { key: 'ride', name: 'Ride', more: true, mark: '◎' },
  { key: 'hh', name: 'Hi-hat', mark: '✕' },
  { key: 't1', name: 'High tom', more: true, mark: '●' },
  { key: 'sn', name: 'Snare', mark: '●' },
  { key: 't4', name: 'Floor tom', more: true, mark: '●' },
  { key: 'bd', name: 'Bass drum', mark: '●' },
];
var RIDES = [constant_ABC_HH_Ride, constant_ABC_HH_Ride_Bell];

var gu = new GrooveUtils();
var gd = null; // the groove (Scribe's groove data)
var undoStack = [];
var settings = { click: true, countIn: true, more: false };
var touch = 'normal'; // what a tap makes: normal, loud or soft
var practiseBar = -1; // the bar looped (-1: all of them)
var ready = false; // the drum sounds are in
var countingIn = false;

function $(id) {
  return document.getElementById(id);
}

// --- The groove and its link ---------------------------------------------------

function grooveFrom(query) {
  return gu.getGrooveDataFromUrlString(query);
}
// the groove's link (its query), as the full editor writes it
function queryOf(groove) {
  groove.viewMode = false;
  var url = gu.getUrlStringFromGrooveData(groove);
  return url.slice(url.indexOf('?'));
}
function slotsPerBar() {
  return gd.notesPerMeasure;
}
function slotsPerBeat() {
  return gd.notesPerMeasure / gd.numBeats;
}
// whether Lite can change this groove (else it plays it as written)
function canWrite(groove) {
  var spb = groove.notesPerMeasure / groove.numBeats;
  return (
    DIVISIONS.indexOf(Number(groove.timeDivision)) >= 0 &&
    Number.isInteger(spb) &&
    !isMixedMeter(groove.barTimeSigs, groove.numberOfMeasures) &&
    !(groove.beatNotes || []).some(Boolean)
  );
}

// something that may fail: the address (a page from a file), storage (a private window), the music
function attempt(fn) {
  try {
    return fn();
  } catch (err) {
    console.log('Scribe Lite: ' + err);
    return null;
  }
}

// remember the groove: in the address (bookmarks, the home screen), on this device, and for the player
function store() {
  var query = queryOf(gd);
  attempt(function () {
    history.replaceState(null, '', location.pathname + query);
  });
  attempt(function () {
    localStorage.setItem(KEY, JSON.stringify({ query: query, settings: settings }));
  });
  $('liteFull').href = './' + query;
  $('liteFullLink').href = './' + query;
  gu.setGrooveData(gd);
  gu.midiNoteHasChanged();
}
// a change to the notes: one step for Oops, the groove read back as Scribe reads it
function commit(fn) {
  undoStack.push(queryOf(gd));
  if (undoStack.length > 100) undoStack.shift();
  fn();
  gd = grooveFrom(queryOf(gd));
  store();
  render();
}

// --- What's in a box -----------------------------------------------------------

function noteAt(row, i) {
  var hh = gd.hh_array[i];
  switch (row) {
    case 'crash':
      return gd.crash_array[i] || (hh === constant_ABC_HH_Crash ? hh : false);
    case 'ride':
      return gd.ride_array[i] || (RIDES.indexOf(hh) >= 0 ? hh : false);
    case 'hh':
      return hh === constant_ABC_HH_Crash || RIDES.indexOf(hh) >= 0 ? false : hh;
    case 'sn':
      return gd.snare_array[i];
    case 't1':
      return gd.toms_array[0][i];
    case 't4':
      return gd.toms_array[3][i];
    case 'bd':
      return gd.kick_array[i] === constant_ABC_KI_Splash ? false : gd.kick_array[i];
  }
  return false;
}

// a cymbal written in the hi-hat line moves to its own line, so the hi-hat can go there
function freeHiHatLine(i) {
  var hh = gd.hh_array[i];
  if (hh === constant_ABC_HH_Crash) gd.crash_array[i] = hh;
  else if (RIDES.indexOf(hh) >= 0) gd.ride_array[i] = hh;
  else return;
  gd.hh_array[i] = false;
}

// what a tap writes on each row: normal, loud, soft
var TAPS = {
  crash: [constant_ABC_HH_Crash, constant_ABC_HH_Crash, constant_ABC_HH_Crash],
  ride: [constant_ABC_HH_Ride, constant_ABC_RD_Accent, constant_ABC_HH_Ride],
  hh: [constant_ABC_HH_Normal, constant_ABC_HH_Accent, constant_ABC_HH_Normal],
  sn: [constant_ABC_SN_Normal, constant_ABC_SN_Accent, constant_ABC_SN_Ghost],
  t1: [constant_ABC_T1_Normal, constant_ABC_T1_Accent, constant_ABC_T1_Ghost],
  t4: [constant_ABC_T4_Normal, constant_ABC_T4_Accent, constant_ABC_T4_Ghost],
};
function lineOf(row) {
  return {
    crash: gd.crash_array,
    ride: gd.ride_array,
    hh: gd.hh_array,
    sn: gd.snare_array,
    t1: gd.toms_array[0],
    t4: gd.toms_array[3],
  }[row];
}

// the bass drum keeps a hi-hat foot on the same note
function setKick(i, on) {
  var foot = [constant_ABC_KI_Splash, constant_ABC_KI_SandK].indexOf(gd.kick_array[i]) >= 0;
  if (on) gd.kick_array[i] = foot ? constant_ABC_KI_SandK : constant_ABC_KI_Normal;
  else gd.kick_array[i] = foot ? constant_ABC_KI_Splash : false;
}

function setNote(row, i, on) {
  if (row === 'bd') {
    setKick(i, on);
    return;
  }
  freeHiHatLine(i);
  lineOf(row)[i] = on ? TAPS[row][['normal', 'loud', 'soft'].indexOf(touch)] : false;
  if (row === 't1' || row === 't4') gd.showToms = true;
}

function tapBox(row, i) {
  commit(function () {
    setNote(row, i, !noteAt(row, i));
  });
}

// --- Bars and note settings ------------------------------------------------------

// every line of notes in the groove, for changes to every bar
function noteLines(groove) {
  return ['hh_array', 'snare_array', 'kick_array', 'crash_array', 'ride_array', 'sticking_array']
    .map(function (name) {
      return { owner: groove, name: name };
    })
    .concat(
      groove.toms_array.map(function (tom, k) {
        return { owner: groove.toms_array, name: k };
      })
    );
}
var PER_BAR = ['straightBars', 'barSections', 'sectionRepeats', 'barEndings'];

function addBar() {
  if (gd.numberOfMeasures >= MAX_BARS) {
    toast(MAX_BARS + ' bars is the most here');
    return;
  }
  commit(function () {
    var n = slotsPerBar();
    var bars = gd.numberOfMeasures;
    noteLines(gd).forEach(function (line) {
      var notes = (line.owner[line.name] || []).slice(0, n * bars);
      while (notes.length < n * bars) notes.push(false);
      line.owner[line.name] = notes.concat(notes.slice(n * (bars - 1)));
    });
    PER_BAR.forEach(function (name) {
      var list = gd[name] || [];
      if (list.length) list.push(list[list.length - 1]);
    });
    gd.numberOfMeasures = bars + 1;
  });
}

function removeBar() {
  if (gd.numberOfMeasures <= 1) {
    toast('A groove needs a bar');
    return;
  }
  commit(function () {
    var n = slotsPerBar();
    var bars = gd.numberOfMeasures - 1;
    noteLines(gd).forEach(function (line) {
      line.owner[line.name] = (line.owner[line.name] || []).slice(0, n * bars);
    });
    PER_BAR.forEach(function (name) {
      if (gd[name]) gd[name] = gd[name].slice(0, bars);
    });
    gd.dynamics = (gd.dynamics || []).filter(function (m) {
      return m.bar < bars;
    });
    gd.numberOfMeasures = bars;
    if (practiseBar >= bars) practiseBar = -1;
  });
}

// where a note at a place in a beat goes in another note setting (null: it has no place there).
// 8ths and 16ths keep the time; to or from triplets the & is swung, on the "let" (1 & = 1 - let).
function placeInBeat(k, from, to) {
  if (from === to) return k;
  var tripletsFrom = from === 3,
    tripletsTo = to === 3;
  if (tripletsFrom === tripletsTo) {
    var at = (k * to) / from;
    return Number.isInteger(at) ? at : null;
  }
  var swung = {};
  swung[0] = 0;
  if (tripletsTo) swung[from / 2] = 2;
  else swung[2] = to / 2;
  return k in swung ? swung[k] : null;
}

// another note setting: the notes stay where they are in the beat; one with no place there goes
function changeDivision(division) {
  if (Number(gd.timeDivision) === division) return;
  var oldN = slotsPerBar();
  var oldBeat = slotsPerBeat();
  var newN = calc_notes_per_measure(division, gd.numBeats, gd.noteValue);
  var newBeat = newN / gd.numBeats;
  var dropped = 0;
  commit(function () {
    noteLines(gd).forEach(function (line) {
      var old = line.owner[line.name] || [];
      var notes = [];
      for (var s = 0; s < newN * gd.numberOfMeasures; s++) notes.push(false);
      for (var k = 0; k < oldN * gd.numberOfMeasures; k++) {
        if (!old[k]) continue;
        var place = placeInBeat(k % oldBeat, oldBeat, newBeat);
        if (place === null) dropped++;
        else notes[Math.floor(k / oldBeat) * newBeat + place] = old[k];
      }
      line.owner[line.name] = notes;
    });
    gd.timeDivision = division;
    gd.notesPerMeasure = newN;
    if (division === 12) gd.swingPercent = 0; // (triplets don't swing)
  });
  if (dropped) toast("Some notes don't fit these notes and came out. Oops brings them back.");
}

// one bar of the groove, to loop it
function oneBar(groove, bar) {
  var copy = JSON.parse(JSON.stringify(groove));
  var n = copy.notesPerMeasure;
  noteLines(copy).forEach(function (line) {
    line.owner[line.name] = (line.owner[line.name] || []).slice(bar * n, (bar + 1) * n);
  });
  PER_BAR.concat(['barTimeSigs', 'beatNotes']).forEach(function (name) {
    if (copy[name] && copy[name].length) copy[name] = copy[name].slice(bar, bar + 1);
  });
  copy.barSections = [];
  copy.sectionRepeats = [];
  copy.barEndings = [];
  copy.dynamics = (copy.dynamics || [])
    .filter(function (m) {
      return m.bar === bar;
    })
    .map(function (m) {
      return { bar: 0, at: m.at, mark: m.mark };
    });
  copy.numberOfMeasures = 1;
  return copy;
}

// --- Playing ---------------------------------------------------------------------

function setUpPlayer() {
  gu.AddMidiPlayerToPage('liteEngine', gd.timeDivision, false);
  gu.setGrooveData(gd);
  gu.setTempo(gd.tempo);
  gu.setSwing(gd.swingPercent);
  gu.setSwingStyle(gd.swingStyle);
  var cb = gu.midiEventCallbacks;
  cb.loadMidiDataEvent = function (r, playStarting) {
    var url;
    if (playStarting && settings.countIn) {
      url = gu.MIDI_build_midi_url_count_in_track(gd.numBeats, gd.noteValue);
      gu.midiNoteHasChanged(); // (the groove comes next)
      countingIn = true;
    } else {
      countingIn = false;
      var playing = practiseBar >= 0 ? oneBar(gd, practiseBar) : gd;
      playing.tempo = gu.getTempo();
      playing.swingPercent = gu.getSwing();
      playing.metronomeFrequency = settings.click ? 4 : 0;
      url = gu.create_MIDIURLFromGrooveData(playing);
      gu.midiResetNoteHasChanged();
    }
    gu.loadMIDIFromURL(url);
  };
  cb.leadInPlaying = function () {
    return countingIn;
  };
  // the boxes and the music follow the playing (not the count-in); a looped bar is its own place
  cb.notePlaying = function (r, type, percent) {
    if (type === 'complete') return; // (told a moment before the round's last note)
    if (type === 'clear' || countingIn) {
      showNow(-1);
      return;
    }
    var bars = practiseBar >= 0 ? 1 : gd.numberOfMeasures;
    var slot = Math.floor(percent * slotsPerBar() * bars + 1e-6);
    showNow(slot + Math.max(0, practiseBar) * slotsPerBar());
  };
  gu.percentForSheetMusic = function (percent) {
    if (countingIn) return -1;
    return practiseBar >= 0 ? (practiseBar + percent) / gd.numberOfMeasures : percent;
  };
  var play = cb.playEvent,
    stop = cb.stopEvent,
    pause = cb.pauseEvent,
    loaded = cb.midiInitialized;
  cb.playEvent = function (r) {
    play(r);
    showPlaying(true);
  };
  cb.stopEvent = function (r) {
    stop(r);
    showPlaying(false);
  };
  cb.pauseEvent = function (r) {
    pause(r);
    showPlaying(false);
  };
  cb.midiInitialized = function (r) {
    loaded(r);
    ready = true;
    $('litePlay').classList.remove('loading');
  };
  gu.oneTimeInitializeMidi();
}

function showPlaying(on) {
  $('litePlay').textContent = on ? '■ Stop' : '▶ Play';
  $('litePlay').classList.toggle('on', on);
  if (!on) showNow(-1);
}

var nowShown = -1;
function showNow(slot) {
  if (slot === nowShown) return;
  document.querySelectorAll('.lite-box.now').forEach(function (box) {
    box.classList.remove('now');
  });
  nowShown = slot;
  if (slot >= 0)
    document.querySelectorAll('.lite-box[data-i="' + slot + '"]').forEach(function (box) {
      box.classList.add('now');
    });
}

function changeTempo(step) {
  var tempo = Math.max(30, Math.min(300, gu.getTempo() + step));
  gu.setTempo(tempo);
  gd.tempo = tempo;
  $('liteTempo').textContent = String(tempo);
  store();
}

// --- Drawing the page ----------------------------------------------------------------

function countName(slot) {
  var spb = slotsPerBeat();
  var beat = Math.floor(slot / spb) + 1;
  var k = slot % spb;
  if (k === 0) return String(beat);
  if (spb === 2) return '&';
  if (spb === 3) return ['', 'trip', 'let'][k];
  if (spb === 4) return ['', 'e', '&', 'a'][k];
  return '·';
}

function boxHTML(row, i) {
  var note = noteAt(row.key, i);
  var cls = 'lite-box';
  var label = '';
  if (note) {
    cls += ' on';
    label = row.mark;
    if (String(note).indexOf('!accent!') >= 0) {
      cls += ' loud';
      label = '>' + label;
    } else if (String(note).indexOf('!(.!') >= 0) {
      cls += ' soft';
      label = '(' + label + ')';
    }
  }
  var spb = slotsPerBeat();
  if (i % spb === 0) cls += ' beat';
  return (
    '<button type="button" class="' +
    cls +
    '" data-act="box" data-row="' +
    row.key +
    '" data-i="' +
    i +
    '" aria-pressed="' +
    !!note +
    '" aria-label="' +
    row.name +
    ', ' +
    countName(i % slotsPerBar()) +
    '">' +
    label +
    '</button>'
  );
}

function renderGrid() {
  var rows = ROWS.filter(function (r) {
    return settings.more || !r.more;
  });
  var spb = slotsPerBeat();
  var width = $('liteGrid').clientWidth || 340;
  var fits = Math.max(1, Math.floor((width - 70) / 36)); // boxes a line (a box at least 34 wide)
  var beatsALine = Math.max(1, Math.min(gd.numBeats, Math.floor(fits / spb)));
  var html = '';
  for (var b = 0; b < gd.numberOfMeasures; b++) {
    html += '<div class="lite-bar"><div class="lite-barname">Bar ' + (b + 1) + '</div>';
    for (var from = 0; from < gd.numBeats; from += beatsALine) {
      var beats = Math.min(beatsALine, gd.numBeats - from);
      var first = b * slotsPerBar() + from * spb;
      var count = beats * spb;
      html += '<div class="lite-line" style="--cols:' + count + '"><span></span>';
      for (var c = 0; c < count; c++) {
        var name = countName((first + c) % slotsPerBar());
        html += '<span class="lite-count' + (c % spb === 0 ? ' one' : '') + '">' + name + '</span>';
      }
      rows.forEach(function (row) {
        html += '<span class="lite-rowname">' + row.name + '</span>';
        for (var k = 0; k < count; k++) html += boxHTML(row, first + k);
      });
      html += '</div>';
    }
    html += '</div>';
  }
  $('liteGrid').innerHTML = html;
  var slot = nowShown;
  nowShown = -1;
  showNow(slot);
}

function renderMusic() {
  var box = $('liteMusic');
  var width = Math.max(400, Math.min(1000, box.clientWidth || 600));
  box.innerHTML =
    attempt(function () {
      return gu.renderABCtoSVG(gu.createABCFromGrooveData(gd, width)).svg;
    }) || '';
}

function render() {
  var writable = canWrite(gd);
  $('liteWrite').hidden = !writable;
  $('litePlayOnly').hidden = writable;
  if ($('liteTitle') !== document.activeElement) $('liteTitle').value = gd.title || '';
  $('liteTempo').textContent = String(gu.getTempo());
  $('liteClick').textContent = 'Click: ' + (settings.click ? 'On' : 'Off');
  $('liteClick').classList.toggle('on', settings.click);
  $('liteCountIn').textContent = 'Count me in: ' + (settings.countIn ? 'On' : 'Off');
  $('liteCountIn').classList.toggle('on', settings.countIn);
  $('liteMore').textContent = settings.more ? 'Fewer drums' : 'More drums';
  document.querySelectorAll('[data-act=div]').forEach(function (btn) {
    btn.classList.toggle('on', Number(btn.dataset.v) === Number(gd.timeDivision));
  });
  document.querySelectorAll('[data-act=touch]').forEach(function (btn) {
    btn.classList.toggle('on', btn.dataset.v === touch);
  });
  // the bar to loop, once there is more than one
  var practise = '';
  if (gd.numberOfMeasures > 1) {
    practise =
      '<span class="lite-label">Loop</span>' +
      '<button type="button" class="lite-btn' +
      (practiseBar < 0 ? ' on' : '') +
      '" data-act="loop" data-v="-1">All bars</button>';
    for (var b = 0; b < gd.numberOfMeasures; b++)
      practise +=
        '<button type="button" class="lite-btn' +
        (practiseBar === b ? ' on' : '') +
        '" data-act="loop" data-v="' +
        b +
        '">Bar ' +
        (b + 1) +
        '</button>';
  }
  $('litePractise').innerHTML = practise;
  renderMusic();
  if (writable) renderGrid();
}

var toastTimer = null;
function toast(text) {
  var t = $('liteToast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    t.hidden = true;
  }, 3200);
}

function send() {
  var link = location.origin + location.pathname + queryOf(gd);
  if (navigator.share) {
    navigator.share({ title: gd.title || 'My groove', url: link }).catch(function () {});
    return;
  }
  if (navigator.clipboard) {
    navigator.clipboard.writeText(link).then(
      function () {
        toast('The link is copied: paste it in a message to your teacher');
      },
      function () {
        window.prompt('Copy this link', link);
      }
    );
  } else window.prompt('Copy this link', link);
}

// --- Wiring --------------------------------------------------------------------------

document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]');
  if (!el) return;
  var d = el.dataset;
  switch (d.act) {
    case 'box':
      tapBox(d.row, Number(d.i));
      break;
    case 'slower':
      changeTempo(-5);
      break;
    case 'faster':
      changeTempo(5);
      break;
    case 'click':
      settings.click = !settings.click;
      store();
      render();
      break;
    case 'countin':
      settings.countIn = !settings.countIn;
      store();
      render();
      break;
    case 'loop':
      practiseBar = Number(d.v);
      gu.midiNoteHasChanged();
      render();
      break;
    case 'div':
      changeDivision(Number(d.v));
      break;
    case 'touch':
      touch = d.v;
      render();
      break;
    case 'more':
      settings.more = !settings.more;
      store();
      render();
      break;
    case 'addbar':
      addBar();
      break;
    case 'removebar':
      removeBar();
      break;
    case 'oops':
      if (!undoStack.length) {
        toast('Nothing to take back');
        break;
      }
      gd = grooveFrom(undoStack.pop());
      store();
      render();
      break;
    case 'send':
      e.preventDefault();
      send();
      break;
  }
});
$('litePlay').addEventListener('click', function () {
  if (!ready) {
    toast('The drum sounds are still loading. Try again in a moment.');
    return;
  }
  gu.startOrStopMIDI_playback();
});
$('liteTitle').addEventListener('input', function (e) {
  gd.title = e.target.value.slice(0, 80);
  store();
});
$('liteTitle').addEventListener('change', renderMusic);
var resizeTimer = null;
window.addEventListener('resize', function () {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(render, 200);
});

// the groove: the link's, else this device's last one, else a simple rock beat
(function start() {
  var saved = attempt(function () {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  });
  if (saved && saved.settings) {
    settings.click = saved.settings.click !== false;
    settings.countIn = saved.settings.countIn !== false;
    settings.more = !!saved.settings.more;
  }
  var query = /[?&]Div=/.test(location.search)
    ? location.search
    : (saved && saved.query) || DEFAULT_GROOVE;
  gd = grooveFrom(query);
  if (!settings.more)
    settings.more = ['crash', 'ride', 't1', 't4'].some(function (row) {
      for (var i = 0; i < gd.notesPerMeasure * gd.numberOfMeasures; i++)
        if (noteAt(row, i)) return true;
      return false;
    });
  $('litePlay').classList.add('loading');
  setUpPlayer();
  store();
  render();
})();
