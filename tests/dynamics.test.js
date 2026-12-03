import { describe, it, expect } from 'vitest';
import {
  barTicksOf,
  decorationSlots,
  dynamicGains,
  dynamicsFromUrl,
  dynamicsHeader,
  dynamicsToUrl,
  keepDecorations,
  marksAt,
  marksOfNewBars,
  scaledVelocity,
  setMark,
  slotGains,
  withDecorations,
  writtenDecorations,
} from '../js/dynamics.js';

// Infinity Drumming, 2026: dynamics for the whole kit.

const BAR = barTicksOf(4, 4); // 96 ticks
const ticks = () => BAR;

describe('dynamics in the link', () => {
  it('reads and writes marks by bar, ticks and mark', () => {
    const marks = dynamicsFromUrl('1:0:p,1:0:cresc,3:48:f,2:24:subff,4:0:end', 4);
    expect(marks).toEqual([
      { bar: 0, at: 0, mark: 'p' },
      { bar: 0, at: 0, mark: 'cresc' },
      { bar: 1, at: 24, mark: 'subff' },
      { bar: 2, at: 48, mark: 'f' },
      { bar: 3, at: 0, mark: 'end' },
    ]);
    expect(dynamicsToUrl(marks)).toBe('1:0:p,1:0:cresc,2:24:subff,3:48:f,4:0:end');
  });

  it('leaves out marks it does not know, or past the last bar', () => {
    expect(dynamicsFromUrl('1:0:loud,9:0:p,x,2:0:mf', 4)).toEqual([{ bar: 1, at: 0, mark: 'mf' }]);
    expect(dynamicsToUrl([])).toBe('');
  });
});

describe('putting a mark at a place', () => {
  it('keeps one level and one hairpin mark at a place', () => {
    let marks = setMark([], 0, 0, 'p');
    marks = setMark(marks, 0, 0, 'cresc');
    marks = setMark(marks, 0, 0, 'mf'); // (the level changes, the hairpin stays)
    expect(marksAt(marks, 0, 0).map((m) => m.mark)).toEqual(['mf', 'cresc']);
    marks = setMark(marks, 0, 0, 'dim');
    expect(marksAt(marks, 0, 0).map((m) => m.mark)).toEqual(['mf', 'dim']);
    expect(setMark(marks, 0, 0, 'clear')).toEqual([]);
  });

  it('needs no hairpin end where there is a level', () => {
    let marks = setMark([], 1, 0, 'end');
    marks = setMark(marks, 1, 0, 'f');
    expect(marks).toEqual([{ bar: 1, at: 0, mark: 'f' }]);
    expect(setMark(marks, 1, 0, 'end')).toEqual([{ bar: 1, at: 0, mark: 'f' }]);
  });

  it('follows the bars when they are added, copied or removed', () => {
    const marks = [
      { bar: 0, at: 0, mark: 'p' },
      { bar: 1, at: 12, mark: 'f' },
    ];
    // bar 1 copied right after itself; bar 2 is bar 3 now
    const copied = marksOfNewBars(marks, (bar) => (bar == 1 ? [1, 2] : [bar + 1]));
    expect(copied).toEqual([
      { bar: 0, at: 0, mark: 'p' },
      { bar: 1, at: 0, mark: 'p' },
      { bar: 2, at: 12, mark: 'f' },
    ]);
    // bar 1 removed
    expect(marksOfNewBars(marks, (bar) => (bar == 1 ? [] : [bar - 1]))).toEqual([
      { bar: 0, at: 12, mark: 'f' },
    ]);
  });
});

describe('the music', () => {
  it('writes each level, and a hairpin to the next mark written', () => {
    const marks = [
      { bar: 0, at: 0, mark: 'p' },
      { bar: 0, at: 0, mark: 'cresc' },
      { bar: 1, at: 0, mark: 'f' },
      { bar: 1, at: 48, mark: 'subp' },
    ];
    // (one ending at a bar's first note ends on the last note before it)
    expect(writtenDecorations([0, 1], marks, ticks)).toEqual([
      [
        { at: 0, deco: '!pL!!crescendo(!' }, // (set left of its note)
        { at: 95, deco: '!crescendo)!' },
      ],
      [
        { at: 0, deco: '!f!' },
        { at: 48, deco: '!subp!' },
      ],
    ]);
    marks[2] = { bar: 1, at: 24, mark: 'f' };
    // (a level a hairpin ends at is set just right of its note)
    expect(writtenDecorations([0, 1], marks, ticks)[1][0]).toEqual({
      at: 24,
      deco: '!crescendo)!!fR!',
    });
  });

  it('runs a hairpin with nothing after it to the last note of the music', () => {
    const marks = [{ bar: 0, at: 24, mark: 'dim' }];
    expect(writtenDecorations([0], marks, ticks)).toEqual([
      [
        { at: 24, deco: '!diminuendo(!' },
        { at: 95, deco: '!diminuendo)!' },
      ],
    ]);
    // a bar written twice: its second time ends the first's hairpin
    expect(writtenDecorations([0, 0], marks, ticks)).toEqual([
      [{ at: 24, deco: '!diminuendo(!' }],
      [
        { at: 24, deco: '!diminuendo)!!diminuendo(!' },
        { at: 95, deco: '!diminuendo)!' },
      ],
    ]);
  });

  it('ends a hairpin at an end mark, and writes nothing for an end with none running', () => {
    const marks = [
      { bar: 0, at: 0, mark: 'end' },
      { bar: 0, at: 24, mark: 'cresc' },
      { bar: 0, at: 72, mark: 'end' },
    ];
    expect(writtenDecorations([0], marks, ticks)).toEqual([
      [
        { at: 24, deco: '!crescendo(!' },
        { at: 72, deco: '!crescendo)!' },
      ],
    ]);
  });

  it('puts the decorations on the slots of the bar as written', () => {
    const decos = [
      { at: 0, deco: '!p!' },
      { at: 50, deco: '!f!' },
    ];
    expect(decorationSlots(decos, 16, BAR)).toEqual([
      '!p!',
      ...Array(7).fill(false),
      '!f!', // (50 ticks: in the 9th 16th)
      ...Array(7).fill(false),
    ]);
    expect(decorationSlots([], 16, BAR)).toBeNull();
  });

  it('puts them on the stickings voice, a hidden note where nothing is written', () => {
    expect(withDecorations(['"R"x', false, '""x'], ['!p!', '!f!', false])).toEqual([
      '!p!"R"x',
      '!f!x',
      '""x',
    ]);
    const stickings = ['"R"x'];
    expect(withDecorations(stickings, null)).toBe(stickings);
  });

  it("writes the header lines: under the stave, and each subito level's text", () => {
    expect(dynamicsHeader([])).toBe('');
    expect(dynamicsHeader([{ bar: 0, at: 0, mark: 'p' }])).toBe(
      '%%volume below\n%%dynamic below\n'
    );
    // with hairpins, each level set left and right of its note too
    expect(
      dynamicsHeader([
        { bar: 0, at: 0, mark: 'p' },
        { bar: 0, at: 0, mark: 'dim' },
        { bar: 1, at: 0, mark: 'subf' },
      ])
    ).toBe(
      '%%volume below\n%%dynamic below\n%%setfont-3 Times-Italic 16\n' +
        '%%deco pL 6 pf 18 12 0 p\n%%deco pR 6 pf 18 0 12 p\n' +
        '%%deco subf 6 pf 18 31 7 $3sub.$0 f\n%%deco subfL 6 pf 18 40 0 $3sub.$0 f\n' +
        '%%deco subfR 6 pf 18 0 40 $3sub.$0 f\n'
    );
    expect(dynamicsHeader([{ bar: 0, at: 0, mark: 'subp' }])).toBe(
      '%%volume below\n%%dynamic below\n%%setfont-3 Times-Italic 16\n' +
        '%%deco subp 6 pf 18 32 8 $3sub.$0 p\n'
    );
  });

  it('writes fp and sfz in the style of the other marks', () => {
    const marks = [
      { bar: 0, at: 0, mark: 'fp' },
      { bar: 0, at: 48, mark: 'sfz' },
    ];
    expect(writtenDecorations([0], marks, ticks)).toEqual([
      [
        { at: 0, deco: '!fp!' },
        { at: 48, deco: '!sfz!' },
      ],
    ]);
    expect(dynamicsHeader(marks)).toBe(
      '%%volume below\n%%dynamic below\n%%setfont-3 Times-Italic 16\n' +
        '%%deco fp 6 pf 18 3 12 fp\n%%deco sfz 6 pf 18 4 10 $3s$0f$3z$0\n'
    );
  });

  it('sets a level a hairpin starts at left of its note, one it ends at right', () => {
    const marks = [
      { bar: 0, at: 0, mark: 'fp' },
      { bar: 0, at: 0, mark: 'cresc' },
      { bar: 0, at: 48, mark: 'sfz' },
      { bar: 0, at: 48, mark: 'dim' },
      { bar: 0, at: 72, mark: 'mp' },
    ];
    expect(writtenDecorations([0], marks, ticks)).toEqual([
      [
        { at: 0, deco: '!fpL!!crescendo(!' },
        { at: 48, deco: '!crescendo)!!sfz!!diminuendo(!' }, // (both: as abc2svg sets it)
        { at: 72, deco: '!diminuendo)!!mpR!' },
      ],
    ]);
  });

  it('keeps the decorations when a voice is written again, by time', () => {
    const before = 'V:Stickings\n!p!"R"x2"L"x2 x4 !f!x8 |\n';
    const after = 'V:Stickings\n%%tuplets 1 0 0\n"1"x4 (3:2:3"2"x2x2"3"x2 x8 |\n';
    expect(keepDecorations(before, after)).toBe(
      'V:Stickings\n%%tuplets 1 0 0\n!p!"1"x4 (3:2:3"2"x2x2"3"x2 !f!x8 |\n'
    );
  });
});

describe('playback', () => {
  it('plays as always without dynamics', () => {
    expect(dynamicGains([], 2, ticks)).toBeNull();
    expect(slotGains(null, 0, 16, BAR)).toBeNull();
    expect(scaledVelocity(85, undefined)).toBe(85);
  });

  it('plays mf before the first mark, then each level', () => {
    const gains = dynamicGains(
      [
        { bar: 0, at: 48, mark: 'p' },
        { bar: 1, at: 0, mark: 'subff' },
      ],
      2,
      ticks
    );
    expect(gains(0, 0)).toBeCloseTo(0.33);
    expect(gains(0, 48)).toBeCloseTo(0.106);
    expect(gains(0, 95)).toBeCloseTo(0.106);
    expect(gains(1, 0)).toBeCloseTo(0.918);
  });

  it('gets louder note by note through a crescendo to the next level', () => {
    const gains = dynamicGains(
      [
        { bar: 0, at: 0, mark: 'p' },
        { bar: 0, at: 0, mark: 'cresc' },
        { bar: 1, at: 0, mark: 'f' },
      ],
      2,
      ticks
    );
    expect(gains(0, 0)).toBeCloseTo(0.106);
    const middle = gains(0, 48);
    expect(middle).toBeGreaterThan(0.106);
    expect(middle).toBeLessThan(0.565);
    expect(middle).toBeCloseTo(Math.sqrt(0.106 * 0.565)); // (evenly to the ear)
    expect(gains(1, 0)).toBeCloseTo(0.565);
  });

  it('goes one level on through a hairpin that just ends', () => {
    const gains = dynamicGains(
      [
        { bar: 0, at: 0, mark: 'mf' },
        { bar: 0, at: 0, mark: 'dim' },
        { bar: 0, at: 48, mark: 'end' },
      ],
      1,
      ticks
    );
    expect(gains(0, 48)).toBeCloseTo(0.188); // mp
    expect(gains(0, 90)).toBeCloseTo(0.188);
  });

  it('plays fp forte on its note and piano after it, sfz well over the level on its note only', () => {
    const gains = dynamicGains(
      [
        { bar: 0, at: 0, mark: 'fp' },
        { bar: 0, at: 48, mark: 'sfz' },
        { bar: 1, at: 0, mark: 'ff' },
        { bar: 1, at: 24, mark: 'sfz' },
      ],
      2,
      ticks
    );
    expect(gains(0, 0)).toBeCloseTo(0.565); // f
    expect(gains(0, 6)).toBeCloseTo(0.106); // p after it
    expect(gains(0, 48)).toBeCloseTo(0.565); // an sfz in p: at least f
    expect(gains(0, 54)).toBeCloseTo(0.106); // then p again
    expect(gains(1, 24)).toBeCloseTo(1.45); // an sfz in ff: as loud as fff
    expect(gains(1, 30)).toBeCloseTo(0.918);
  });

  it('takes a hairpin to an fp to its forte, and through to an sfz one level on', () => {
    const toFp = dynamicGains(
      [
        { bar: 0, at: 0, mark: 'p' },
        { bar: 0, at: 0, mark: 'cresc' },
        { bar: 1, at: 0, mark: 'fp' },
      ],
      2,
      ticks
    );
    expect(toFp(0, 90)).toBeLessThan(0.565);
    expect(toFp(0, 90)).toBeGreaterThan(0.45);
    const toSfz = dynamicGains(
      [
        { bar: 0, at: 0, mark: 'p' },
        { bar: 0, at: 0, mark: 'cresc' },
        { bar: 0, at: 48, mark: 'sfz' },
      ],
      1,
      ticks
    );
    expect(toSfz(0, 54)).toBeCloseTo(0.188); // mp after it
    expect(toSfz(0, 48)).toBeCloseTo(0.565);
  });

  it("gives a bar's slots their level, and notes a loudness of 1 to 127", () => {
    const gains = dynamicGains([{ bar: 0, at: 0, mark: 'fff' }], 1, ticks);
    expect(slotGains(gains, 0, 4, BAR)).toEqual([1.45, 1.45, 1.45, 1.45]);
    expect(scaledVelocity(85, 1.45)).toBe(123);
    expect(scaledVelocity(120, 1.45)).toBe(127);
    expect(scaledVelocity(25, 0.01)).toBe(1);
  });
});
