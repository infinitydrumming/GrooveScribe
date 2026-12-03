// Infinity Drumming, 2026: dynamics for the whole kit, ppp to fff, crescendo and
// diminuendo hairpins, subito ("sub. p"), and fp and sfz on one note.
//
// A groove's dynamics are marks on its bars, each at a time from its bar's start
// (in TICKS: 24 to a quarter note, so a mark keeps its place whatever the note
// setting), in the link as Dyn=1:0:p,1:0:cresc,3:0:f (bar from 1, ticks, mark).
// A slot holds at most one level (a subito level, fp or sfz) and one hairpin mark: a
// crescendo or diminuendo starts there, or a hairpin ends there ("end"). A hairpin
// runs to the next mark after it.
//
// The music writes them under the stave (abc2svg's own dynamics and hairpins, on
// the hidden notes of the stickings voice); playback scales every drum's loudness
// by the level in effect, a hairpin's notes getting louder or softer note by note
// to the next level (or one level on, when it just ends). Levels are read in the
// order the bars are written, so a bar plays the same each time it comes round.

var TICKS_PER_QUARTER = 24;

/** the levels, softest first */
var LEVELS = ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'];

// each level's loudness, a share of the note's own (85 a normal note, at most 127).
// The drums can't play much louder than a groove without dynamics (at fff the kick,
// snare and hi-hat together already reach the most the speakers take), so the room
// is made below, each step down a little more than the one above: 2.4 dB from fff
// to ff, then 2.8, 3.6, 4.4, 5.5, 6.5 and 7.2 from pp to ppp (a normal note 3 there:
// a note's loudness is a whole number, 1 at least). 32 dB from ppp to fff, p to f
// 13.5 dB. (Steps of 2-3 dB all through, 18 dB in all, were too alike on a phone.)
var GAINS = [0.035, 0.08, 0.17, 0.32, 0.53, 0.8, 1.1, 1.45];

/** the level before a groove's first mark */
var DEFAULT_LEVEL = 'mf';

// abc2svg's own widths for each level's text, left and right of its note
var LEVEL_WIDTHS = {
  ppp: [8, 20],
  pp: [5, 14],
  p: [2, 8],
  mp: [6, 16],
  mf: [6, 13],
  f: [1, 7],
  ff: [2, 10],
  fff: [4, 13],
  fp: [3, 12],
  sfz: [4, 10],
};

// marks of one note in the level's place: fp (that note forte, piano after it) and
// sfz (that note strongly accented, the level as it was after it)
var ONE_NOTE = ['fp', 'sfz'];

var HAIRPINS = ['cresc', 'dim', 'end'];
var SUBITO = 'sub';

/** @typedef {{bar: number, at: number, mark: string}} DynamicMark  bar from 0, `at` in ticks */

/** a level, a subito level ("subp") or a hairpin mark ("cresc", "dim", "end") */
function isMark(mark) {
  return isLevelMark(mark) || HAIRPINS.indexOf(mark) >= 0;
}

/** a mark in a place's level: a level, a subito level, fp or sfz */
export function isLevelMark(mark) {
  return LEVELS.indexOf(levelOf(mark)) >= 0 || ONE_NOTE.indexOf(mark) >= 0;
}

/** "subp" → "p", "p" → "p" */
export function levelOf(mark) {
  var text = String(mark);
  return text.indexOf(SUBITO) === 0 ? text.slice(SUBITO.length) : text;
}

export function isSubito(mark) {
  return String(mark).indexOf(SUBITO) === 0 && LEVELS.indexOf(levelOf(mark)) >= 0;
}

/** how long a bar is, in ticks */
export function barTicksOf(top, bottom) {
  return (Number(top) * 4 * TICKS_PER_QUARTER) / Number(bottom);
}

function byPlace(a, b) {
  return a.bar - b.bar || a.at - b.at || kindOrder(a.mark) - kindOrder(b.mark);
}

// at one place: a hairpin's end, then the level, then a new hairpin
function kindOrder(mark) {
  if (mark == 'end') return 0;
  return isLevelMark(mark) ? 1 : 2;
}

/**
 * The marks of a link's "Dyn=1:0:p,1:0:cresc,3:0:f" (bars from 1), in order; any
 * mark not understood, or past the groove's bars, is left out.
 * @returns {DynamicMark[]}
 */
export function dynamicsFromUrl(text, numberOfBars) {
  var marks = [];
  String(text || '')
    .split(',')
    .forEach(function (part) {
      var bits = /^(\d+):(\d+):([a-z]+)$/.exec(part.trim());
      if (!bits) return;
      var bar = Number(bits[1]) - 1;
      if (bar < 0 || bar >= numberOfBars || !isMark(bits[3])) return;
      marks = setMark(marks, bar, Number(bits[2]), bits[3]);
    });
  return marks;
}

/** the link's "1:0:p,1:0:cresc,3:0:f" ('' with none) */
export function dynamicsToUrl(marks) {
  return (marks || [])
    .slice()
    .sort(byPlace)
    .map(function (m) {
      return m.bar + 1 + ':' + m.at + ':' + m.mark;
    })
    .join(',');
}

/** the marks at one place */
export function marksAt(marks, bar, at) {
  return (marks || []).filter(function (m) {
    return m.bar == bar && m.at == at;
  });
}

/**
 * The marks with `mark` put at one place: it takes the place of the same kind of
 * mark there (a level, or a hairpin mark); a level there ends a hairpin anyway, so
 * an "end" goes. "clear" takes every mark there away.
 * @returns {DynamicMark[]}
 */
export function setMark(marks, bar, at, mark) {
  var level = isLevelMark(mark);
  var kept = (marks || []).filter(function (m) {
    if (m.bar != bar || m.at != at) return true;
    if (mark == 'clear') return false;
    if (level) return !isLevelMark(m.mark) && m.mark != 'end';
    return isLevelMark(m.mark);
  });
  if (mark != 'clear' && isMark(mark)) {
    // (an end where a level is says nothing more)
    var hasLevel = kept.some(function (m) {
      return m.bar == bar && m.at == at && isLevelMark(m.mark);
    });
    if (!(mark == 'end' && hasLevel)) kept.push({ bar: bar, at: at, mark: mark });
  }
  return kept.sort(byPlace);
}

/**
 * The marks after bars have been added, removed, copied or moved: `newBars(bar)`
 * gives a bar's new numbers (from 1; [] once it is gone, two for a copy).
 * @returns {DynamicMark[]}
 */
export function marksOfNewBars(marks, newBars) {
  var moved = [];
  (marks || []).forEach(function (m) {
    newBars(m.bar + 1).forEach(function (bar) {
      moved.push({ bar: bar - 1, at: m.at, mark: m.mark });
    });
  });
  return moved.sort(byPlace);
}

// --- The music ------------------------------------------------------------------

var HAIRPIN_DECO = { cresc: 'crescendo', dim: 'diminuendo' };

/**
 * What the music writes for the bars written, in order (`written`: each one's bar
 * of the groove; a bar can be written more than once): per written bar, its
 * decorations by place, [{at, deco}]. A hairpin runs to the next mark written
 * after it, or to the end of the music. Marks past a bar's end (`barTicks(bar)`)
 * are left out.
 * @param {number[]} written
 * @param {DynamicMark[]} marks
 * @param {(bar: number) => number} barTicks
 * @returns {{at: number, deco: string}[][]}
 */
export function writtenDecorations(written, marks, barTicks) {
  var out = written.map(function () {
    return [];
  });
  var events = [];
  written.forEach(function (bar, k) {
    marks.forEach(function (m) {
      if (m.bar == bar && m.at < barTicks(bar)) events.push({ k: k, at: m.at, mark: m.mark });
    });
  });
  events.sort(function (a, b) {
    return a.k - b.k || a.at - b.at || kindOrder(a.mark) - kindOrder(b.mark);
  });
  var add = function (k, at, deco) {
    var place = out[k].find(function (d) {
      return d.at == at;
    });
    if (place) place.deco += deco;
    else out[k].push({ at: at, deco: deco });
  };
  var open = ''; // the hairpin running, if any
  var from = { k: 0, at: 0 }; // where it started
  var endedAt = null; // the event a hairpin ended at, on its own note
  events.forEach(function (e, n) {
    if (open) {
      // one ending at a bar's first note ends on the bar before's last (as engraved:
      // not a stub at the start of a new line)
      var before = e.k - 1;
      var last = before >= 0 ? barTicks(written[before]) - 1 : 0;
      if (e.at === 0 && before >= 0 && (from.k < before || last - from.at > TICKS_PER_QUARTER / 2))
        add(before, last, '!' + open + ')!');
      else {
        add(e.k, e.at, '!' + open + ')!');
        endedAt = e;
      }
      open = '';
    }
    if (isLevelMark(e.mark)) {
      var next = events[n + 1];
      var starts = next && next.k == e.k && next.at == e.at && HAIRPIN_DECO[next.mark];
      add(e.k, e.at, '!' + e.mark + levelSide(endedAt === e, !!starts) + '!');
    } else if (HAIRPIN_DECO[e.mark]) {
      add(e.k, e.at, '!' + HAIRPIN_DECO[e.mark] + '(!');
      open = HAIRPIN_DECO[e.mark];
      from = e;
    }
  });
  if (open && written.length) {
    // (to the music's last note)
    var last = written.length - 1;
    add(last, barTicks(written[last]) - 1, '!' + open + ')!');
  }
  out.forEach(function (decos) {
    decos.sort(function (a, b) {
      return a.at - b.at;
    });
  });
  return out;
}

/**
 * A written bar's decorations on its slots (`slots` of them in the bar, as the
 * music's writer has the bar), each slot the decorations starting in it ('' for
 * none); null with none at all.
 * @param {{at: number, deco: string}[]} decos
 * @returns {(string | false)[] | null}
 */
export function decorationSlots(decos, slots, barTicks) {
  if (!decos || !decos.length) return null;
  /** @type {(string | false)[]} */
  var out = [];
  for (var s = 0; s < slots; s++) out.push(false);
  decos.forEach(function (d) {
    var slot = Math.min(slots - 1, Math.floor((d.at * slots) / barTicks + 1e-9));
    out[slot] = (out[slot] || '') + d.deco;
  });
  return out;
}

/**
 * The music's header lines for dynamics: under the stave, and how a subito level
 * is written ("sub." then the level); '' with no marks.
 */
export function dynamicsHeader(marks) {
  if (!marks || !marks.length) return '';
  var header = '%%volume below\n%%dynamic below\n';
  // the decorations of our own: subito, fp and sfz (as abc2svg's: its s and z in
  // italic, its f bold, but the size of the other marks), and with hairpins every
  // level set left or right of its note too (see levelSide)
  var own = {};
  var hairpins = marks.some(function (m) {
    return HAIRPIN_DECO[m.mark];
  });
  marks.forEach(function (m) {
    if (!isLevelMark(m.mark)) return;
    if (!LEVEL_DECOS[m.mark]) own[m.mark] = { mark: m.mark, side: '' };
    if (hairpins) {
      own[m.mark + 'L'] = { mark: m.mark, side: 'L' };
      own[m.mark + 'R'] = { mark: m.mark, side: 'R' };
    }
  });
  var names = Object.keys(own).sort();
  if (
    names.some(function (name) {
      return isSubito(own[name].mark) || own[name].mark == 'sfz';
    })
  )
    header += '%%setfont-3 Times-Italic 16\n';
  names.forEach(function (name) {
    var level = levelOf(own[name].mark);
    var w = LEVEL_WIDTHS[level].slice();
    var text = level == 'sfz' ? '$3s$0f$3z$0' : level;
    if (isSubito(own[name].mark)) {
      w[0] += 30; // ("sub. " about 30 more to its left)
      text = '$3sub.$0 ' + level;
    }
    if (own[name].side == 'L') w = [w[0] + w[1] + 2, 0]; // (ending just before its note)
    if (own[name].side == 'R') w = [0, w[0] + w[1] + 2]; // (starting at its note)
    header += '%%deco ' + name + ' 6 pf 18 ' + w[0] + ' ' + w[1] + ' ' + text + '\n';
  });
  return header;
}

// abc2svg's own level decorations
var LEVEL_DECOS = { ppp: 1, pp: 1, p: 1, mp: 1, mf: 1, f: 1, ff: 1, fff: 1 };

// Where a level sits by its note: abc2svg starts a hairpin at its note and ends one
// just before it, over a level's text there. So a level a hairpin starts at is set
// just left of the note ("L"), one a hairpin ends at just right ("R"); with both,
// or neither, as abc2svg sets it ('').
function levelSide(ends, starts) {
  if (starts == ends) return '';
  return starts ? 'L' : 'R';
}

/**
 * The stickings voice's tokens with the decorations in front: a slot with a
 * decoration and nothing written gets a hidden note of its own.
 * @param {(string | false)[]} sticking_array
 * @param {(string | false)[] | null | undefined} decorations
 */
export function withDecorations(sticking_array, decorations) {
  if (!decorations) return sticking_array;
  return sticking_array.map(function (token, slot) {
    var deco = decorations[slot];
    return deco ? deco + (token || 'x') : token;
  });
}

// The hidden notes of a voice's ABC, in order: where each one's text starts
// (before its chord symbols and decorations), when it starts (in the music's
// units, tuplets counted), and the decorations in front of it.
function voiceNotes(voice) {
  var st = { notes: [], time: 0, mult: 1, left: 0, groupStart: -1, decos: '' };
  var i = 0;
  while (i < voice.length) i = readToken(voice, i, st);
  return st.notes;
}

// reads the token at i (a note, a tuplet, or something taking no time): where the next starts
function readToken(voice, i, st) {
  var c = voice[i];
  if (c == '%' && (i === 0 || voice[i - 1] == '\n')) return after(voice, i, '\n');
  if (c == '"' || c == '!') return readPrefix(voice, i, st);
  if (c == '[' && /^\[[A-Za-z]:/.test(voice.substr(i, 3))) return after(voice, i, ']');
  if (c == '(' && /\d/.test(voice[i + 1] || '')) return readTuplet(voice, i, st);
  if (/[xzA-Ga-g]/.test(c)) return readNote(voice, i, st);
  return i + 1;
}

// just after the next `end` from i (the voice's end for none)
function after(voice, i, end) {
  var at = voice.indexOf(end, i + 1);
  return at < 0 ? voice.length : at + 1;
}

// a chord symbol or decoration in front of a note
function readPrefix(voice, i, st) {
  if (st.groupStart < 0) st.groupStart = i;
  var next = after(voice, i, voice[i]);
  if (voice[i] == '!') st.decos += voice.slice(i, next);
  return next;
}

// "(p:q:r": the next r notes take q/p of their time
function readTuplet(voice, i, st) {
  var bits = /^\((\d+)(?::(\d*))?(?::(\d*))?/.exec(voice.substr(i, 12)) || ['(', '3'];
  var p = Number(bits[1]);
  st.mult = (Number(bits[2]) || (p == 3 || p == 6 ? 2 : 3)) / p;
  st.left = Number(bits[3]) || p;
  return i + bits[0].length;
}

function readNote(voice, i, st) {
  var length = /^[xzA-Ga-g][,']*(\d*)(\/(\d*))?/.exec(voice.substr(i, 12)) || [voice[i], ''];
  var units = (Number(length[1]) || 1) / (length[2] ? Number(length[3]) || 2 : 1);
  if (st.left > 0) {
    units *= st.mult;
    st.left--;
  }
  st.notes.push({ index: st.groupStart < 0 ? i : st.groupStart, time: st.time, decos: st.decos });
  st.time += units;
  st.groupStart = -1;
  st.decos = '';
  return i + length[0].length;
}

/**
 * A voice written again (the click's count in the stickings voice) with the
 * dynamics of the voice it replaces: each decoration on the hidden note starting
 * at, or last before, the time it had.
 * @param {string} before  the voice as it was
 * @param {string} after  the voice written again
 */
export function keepDecorations(before, after) {
  var moved = voiceNotes(before).filter(function (n) {
    return n.decos;
  });
  if (!moved.length) return after;
  var notes = voiceNotes(after);
  if (!notes.length) return after;
  var inserts = [];
  moved.forEach(function (m) {
    var target = notes[0];
    notes.forEach(function (n) {
      if (n.time <= m.time + 1e-6) target = n;
    });
    inserts.push({ index: target.index, decos: m.decos });
  });
  inserts.sort(function (a, b) {
    return b.index - a.index; // (from the end, so the places hold)
  });
  var out = after;
  inserts.forEach(function (ins) {
    out = out.slice(0, ins.index) + ins.decos + out.slice(ins.index);
  });
  return out;
}

// --- Playback -------------------------------------------------------------------

// a one-note mark's loudness: fp's note forte, sfz's well over the level it is in
function oneNoteGain(mark, gain) {
  if (mark == 'fp') return gainOfLevel('f');
  return Math.min(GAINS[GAINS.length - 1], Math.max(gainOfLevel('f'), gain * 1.6));
}

// the level after a mark in a place's level (fp: piano; sfz: as it was)
function gainAfter(mark, gain) {
  if (mark == 'fp') return gainOfLevel('p');
  return mark == 'sfz' ? gain : gainOfLevel(levelOf(mark));
}

// what a hairpin heads for: the next mark's level (fp's forte note), else one level on
function hairpinTarget(next, gain, step) {
  if (!next || !isLevelMark(next.mark) || next.mark == 'sfz') return stepGain(gain, step);
  return next.mark == 'fp' ? gainOfLevel('f') : gainOfLevel(levelOf(next.mark));
}

function gainOfLevel(level) {
  var i = LEVELS.indexOf(level);
  return GAINS[i < 0 ? LEVELS.indexOf(DEFAULT_LEVEL) : i];
}

// a level's loudness one level up (+1) or down (-1) from a loudness
function stepGain(gain, step) {
  var nearest = 0;
  GAINS.forEach(function (g, i) {
    if (Math.abs(Math.log(g / gain)) < Math.abs(Math.log(GAINS[nearest] / gain))) nearest = i;
  });
  return GAINS[Math.max(0, Math.min(GAINS.length - 1, nearest + step))];
}

/**
 * How loud the groove plays at each place (a share of each note's own loudness),
 * from its marks with its bars in order (`barTicks(bar)` each long): a function of
 * (bar, at); null with no marks (the groove plays as it always has).
 * @param {DynamicMark[]} marks
 * @param {number} numberOfBars
 * @param {(bar: number) => number} barTicks
 * @returns {((bar: number, at: number) => number) | null}
 */
export function dynamicGains(marks, numberOfBars, barTicks) {
  var starts = [0];
  for (var b = 0; b < numberOfBars; b++) starts.push(starts[b] + barTicks(b));
  var end = starts[numberOfBars];
  var events = (marks || [])
    .filter(function (m) {
      return m.bar < numberOfBars && m.at < barTicks(m.bar);
    })
    .map(function (m) {
      return { t: starts[m.bar] + m.at, mark: m.mark };
    })
    .sort(function (a, b) {
      return a.t - b.t || kindOrder(a.mark) - kindOrder(b.mark);
    });
  if (!events.length) return null;
  // the loudness from each place on: steady, or a hairpin's ramp to the next place
  var pieces = [{ t: 0, gain: gainOfLevel(DEFAULT_LEVEL), to: 0, toGain: 0 }];
  var notes = []; // fp's and sfz's notes: {t, gain}
  var gain = gainOfLevel(DEFAULT_LEVEL);
  events.forEach(function (e, n) {
    if (ONE_NOTE.indexOf(e.mark) >= 0) notes.push({ t: e.t, gain: oneNoteGain(e.mark, gain) });
    if (isLevelMark(e.mark)) gain = gainAfter(e.mark, gain);
    if (e.mark == 'cresc' || e.mark == 'dim') {
      var next = events.slice(n + 1).find(function (x) {
        return x.t > e.t;
      });
      var target = hairpinTarget(next, gain, e.mark == 'cresc' ? 1 : -1);
      pieces.push({ t: e.t, gain: gain, to: next ? next.t : end, toGain: target });
      gain = target;
    } else pieces.push({ t: e.t, gain: gain, to: 0, toGain: 0 });
  });
  return function (bar, at) {
    var t = starts[bar] + at;
    var note = notes.find(function (n) {
      return Math.abs(n.t - t) < 0.5;
    });
    if (note) return note.gain;
    var piece = pieces[0];
    pieces.forEach(function (p) {
      if (p.t <= t + 1e-9) piece = p;
    });
    if (!piece.to || piece.to <= piece.t) return piece.gain;
    var share = Math.min(1, (t - piece.t) / (piece.to - piece.t));
    // (louder or softer evenly to the ear: the same step in decibels each tick)
    return piece.gain * Math.pow(piece.toGain / piece.gain, share);
  };
}

/** a bar's slots' loudness (`slots` in the bar), or null when it plays as always */
export function slotGains(gains, bar, slots, barTicks) {
  if (!gains) return null;
  var out = [];
  for (var s = 0; s < slots; s++) out.push(gains(bar, (s * barTicks) / slots));
  return out;
}

/** a note's loudness at a level (1 to 127) */
export function scaledVelocity(velocity, gain) {
  if (gain === undefined || gain === null) return velocity;
  return Math.max(1, Math.min(127, Math.round(velocity * gain)));
}
