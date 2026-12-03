import { describe, it, expect, beforeEach } from 'vitest';
import { newGrooveUtils, installMidiGlobal } from '../helpers/legacyLoader.js';

// Infinity Drumming, 2026: a groove's dynamics from its link, as embeds and
// downloads have them: the music and the MIDI.

const GROOVE =
  '?TimeSig=4/4&Div=16&Tempo=80&Measures=2&H=|x-x-x-x-x-x-x-x-|x-x-x-x-x-x-x-x-|' +
  '&S=|----o-------o---|----o-------o---|&K=|o-------o-------|o-------o-------|';

// each note-on's [note, velocity] in a MIDI data URL (small deltas: no 0x99 in them)
function noteOns(url) {
  const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  const hits = [];
  for (let i = 0; i < bytes.length - 2; i++)
    if (bytes[i] == 0x99) hits.push([bytes[i + 1], bytes[i + 2]]);
  return hits;
}

describe("a groove's dynamics from its link", () => {
  let gu;
  beforeEach(async () => {
    await installMidiGlobal();
    gu = await newGrooveUtils();
  });

  it('keeps them in the link', () => {
    const gd = gu.getGrooveDataFromUrlString(GROOVE + '&Dyn=1:0:p,1:0:cresc,2:0:f,2:48:subp');
    expect(gd.dynamics).toHaveLength(4);
    expect(gu.getUrlStringFromGrooveData(gd)).toContain('&Dyn=1:0:p,1:0:cresc,2:0:f,2:48:subp');
    expect(gu.getUrlStringFromGrooveData(gu.getGrooveDataFromUrlString(GROOVE))).not.toContain(
      'Dyn='
    );
  });

  it('writes them under the stave, with a subito level written out', () => {
    const abc = gu.createABCFromGrooveData(
      gu.getGrooveDataFromUrlString(GROOVE + '&Dyn=1:0:p,1:0:cresc,2:0:f,2:48:subp'),
      800
    );
    expect(abc).toMatch(
      /%%volume below\n%%dynamic below\n[^]*%%deco subp 6 pf 18 32 8 \$3sub\.\$0 p\n[^]*K:/
    );
    expect(abc).toContain('!pL!!crescendo(!'); // (p set left of its note)
    expect(abc).toContain('%%deco pL 6 pf 18 12 0 p\n');
    expect(abc).toContain('!crescendo)!');
    expect(abc).toContain('!f!');
    expect(abc).toContain('!subp!');
    // (none without)
    expect(gu.createABCFromGrooveData(gu.getGrooveDataFromUrlString(GROOVE), 800)).not.toContain(
      'volume'
    );
  });

  it('plays each hit at its level, a crescendo getting louder hit by hit', () => {
    const hihat = (link) =>
      noteOns(gu.create_MIDIURLFromGrooveData(gu.getGrooveDataFromUrlString(link), 'our_MIDI'))
        .filter(([note]) => note == 42)
        .map(([, velocity]) => velocity);
    expect(hihat(GROOVE)).toEqual(Array(16).fill(85));
    const heard = hihat(GROOVE + '&Dyn=1:0:p,1:0:cresc,2:0:f');
    expect(heard[0]).toBe(9); // p: 85 x 0.106
    for (let i = 1; i < 8; i++) expect(heard[i]).toBeGreaterThan(heard[i - 1]);
    expect(heard.slice(8)).toEqual(Array(8).fill(48)); // f: 85 x 0.565
  });
});
