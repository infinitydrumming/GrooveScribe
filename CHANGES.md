# Changes in the Infinity Drumming version

This is a modified version of
[Groove Scribe by Lou Montulli and Mike Johnston](https://github.com/montulli/GrooveScribe),
published at https://groove.infinitydrumming.com from
https://github.com/infinitydrumming/GrooveScribe. It is distributed under the same
licence as the original: the GNU General Public License, version 2 or (at your
option) any later version. See [LICENSE.txt](LICENSE.txt).

As GPL v2 section 2(a) asks, this file records what was changed and when. Every
modified source file also carries a short "Modified by Infinity Drumming" notice.
The original copyright notices and credits are unchanged.

## 2026-12-25 — Playing from a bar, and repeats up to ×32

- A bar's **▶** (orange, first among its tools in the grid) starts playback from that bar, again
  from it if playing: the playing order from the first time that bar plays (its sections, repeats
  and "Play each bar" kept), round again from there, the music still the whole groove. **From bar
  9 ✕** in the play bar (beside the Practise bars box; "From 9" under it on a phone) shows it and
  goes back to bar 1; Length, the rep counter and the cursor follow. Not saved in the link; not
  with the alphabet, which has its own bars (`js/groove_writer.js`: `grooveRun` from
  `wholeGrooveRun` through `fromStartBar`; `js/viewHtml.js`, `css/infinity_layout.css`,
  `gscribe_help.html`).
- "Play each bar" (the alphabet's and a groove's), a section's repeats and the times in a typed
  bar order go up to **×32** (`MAX_PLAY_EACH` in `js/practiceSettings.js`, `MAX_SECTION_REPEATS`
  in `js/sections.js`, `MAX_ORDER_TIMES` in `js/permutations.js`).

## 2026-12-23 — The View menu: Edit, Practice and Lite

- The toolbar's Student view switch is now a **View** menu like the Click and Count menus:
  **Edit** (every tool), **Practice** (the old Student view: just the music, the counting and
  the play bar; links still say `Mode=view`) and **Lite**, which opens the groove being written
  in Scribe Lite with the same link, as Lite's "Open in Infinity Scribe" brings one back. With
  the alphabet on, Lite asks first, as it plays the groove alone; back from Lite, the menu shows
  the view again (`js/main.js`, `js/groove_writer.js`, `css/infinity_layout.css`,
  `gscribe_help.html`; `lite.html` added to the app build, `scripts/build-www.mjs`).

## 2026-12-22 — How long it takes to play

- **Length** in the play bar, beside the time played: how long what's written takes to play,
  worked out before Play is pressed, so lessons can be planned. One time through the playing
  order (sections and their repeats, Play each, trade bars, practised bars, the whole alphabet
  run; each bar as long as its time signature) at the tempo, with the count-in; with the
  practice timer on, the time until it stops (to the end of the bar the time runs out in, and
  the closing crash). It updates with every change and every tempo change, and a tap shows
  what's in it (`js/groove_writer.js`, `js/practiceTimer.js`: `practiceLengthMs`, `lengthText`,
  `css/infinity_layout.css`, `gscribe_help.html`).

## 2026-12-15 — Infinity Scribe Lite

- A one-page, plain-words version of the editor for people who'd rather not use a
  computer (`lite.html`, `js/lite.js`, `css/lite.css`): the music, a big Play button,
  Slower / Faster, the click and a count-in on or off, looping one bar, and big boxes
  to tap notes in (hi-hat, snare, bass drum; crash, ride and two toms under "More
  drums"), normal, loud or soft, in 8ths, 16ths or triplets, with bars added or
  removed and "Oops" to take a change back. Going between straight notes and
  triplets swings the "&" onto the triplet's last note. It reads and writes the
  editor's own links: a groove Lite can't change (Mixed notes, a bar in its own
  time signature) plays as written, with a link to open it in the full editor.
  "Send to my teacher" shares the groove's link. It uses the editor's engine
  (`js/groove_utils.js`) unchanged; nothing in the editor changed.

## 2026-12-03 — Dynamics for the whole kit

- Dynamics, ppp to fff, with crescendo and diminuendo hairpins, subito ("sub. p"),
  fp (that note forte, piano after) and sfz (that note strongly accented), for the
  whole kit (`js/dynamics.js`). The DYNAMICS button shows a row under each
  bar's notes; tapping a place gives a menu of levels, sub. levels, cresc. / dim.
  from here, the end of one, or clear (`js/viewHtml.js`, `js/groove_writer.js`,
  `index.html`, `css/infinity_layout.css`).
- The music writes them under the stave with abc2svg's own dynamics and hairpins, on
  the hidden notes of the stickings voice (`js/abcNotation.js`); a hairpin runs to
  the next mark written (ending on the last note before a bar line when that mark
  is on the bar's first note), and "sub.", fp and sfz are decorations of their own.
  A level a hairpin starts at is set just left of its note and one it ends at just
  right, so the hairpin never runs over its text.
- Playback scales every drum's loudness by the level in effect, a hairpin's notes
  getting louder or softer evenly to the ear (`js/midiFile.js`). fff is about the
  most the speakers take and ppp's normal note is 3, and the 32 dB between them is
  shared about evenly, 4-5 dB a level (a normal note 3, 5, 9, 16, 28, 48, 78, 123
  from ppp to fff): ff is about a groove without dynamics, and a groove plays at mf
  until its first mark.
- In the link as `Dyn=1:0:p,1:0:cresc,3:0:f` (bar, time in the bar at 24 ticks a
  quarter note, mark), so a mark keeps its time whatever the note setting; marks go
  with their bars when bars are added, copied or removed. Grooves without dynamics
  are unchanged, to the byte.

## 2026-11-26 — Short links for very long grooves

- Save & Share's short link turned down a groove whose link was over 8,000
  characters (a 32-bar groove of toms, flams and triplets is about 15,000), giving
  the long link instead. It now takes links up to 100,000 (`functions/api/shorten.js`).
  Short links of up to 8,000 open the full groove as before; a longer one opens as
  `/?s=<code>` and the page fetches its groove (`functions/api/link/[code].js`,
  `js/main.js`) before the editor reads it, so the long link never has to be sent as
  an address, past what browsers and Cloudflare take.

## 2026-11-26 — Loops come round on time; a groove's bars some at a time

- A loop could come back round a little late now and then (10 ms and more when the
  page was busy just then): MIDI.js's player started each time round again from a
  timer, and built the next round in that moment. The play-along's steady clock now
  plays every groove where the sounds play on the audio clock (Web Audio, every
  current browser), with a song or without: each round goes on the clock exactly
  where the one before ends, built a moment ahead (`player()` in
  `js/groove_utils.js`, `js/playAlong.js`). One groove plays at a time on a page.
- The groove page's "Play each bar" can play the bars some at a time: "Play 4 bars
  at a time ×2" plays bars 1-4 twice, then 5-8 twice..., the trade bars before or
  after each block, the music written out as it plays (`grooveBlock`, `grooveRun` in
  `js/groove_writer.js`; links: `EachBars=4`, `js/practiceSettings.js`).

## 2026-11-13 — A bigger play button

- The play button is larger, easier to see and to tap: 68px on a computer (was 54),
  64px on a phone (was 46; 58px on the smallest phones), 54px on a phone held
  sideways (was 44), the play bar a little taller to fit it. On a phone the practice
  timer's "Timer: 5 min" goes on two lines and the tempo and swing rows sit closer,
  so the sliders keep more room than before (`css/infinity_layout.css`).

## 2026-11-12 — Music spacing on Mixed grooves, and every step of it

- A Mixed (beat by beat) groove was laid out as if every bar used all of its grid's
  slots (32nd-note triplets): always one bar a line, as wide as the page. Its bars
  are now laid out by the notes their beats show, as the same notes in a plain note
  setting are (a Mixed groove of 8ths and 16ths: two bars a line, as 16ths)
  (`layoutBarNotes` in `js/groove_writer.js`).
- The Music spacing slider changed only how many bars go on a line, so between whole
  numbers of bars (with one bar a line: from 55% up) it did nothing. Now the lines are
  as wide as their bars at the spacing ("Bars 95% as wide" draws them 95% as wide),
  never narrower than their notes need (`spacedLayout`'s `share`, `js/abcNotation.js`).

## 2026-11-10 — The drum sounds tried again; a last ending's bracket

- When the drum sounds don't load (a network blip, a download cut off, a sound that
  won't decode), MIDI.js waited for ever and the play button stayed on its "not
  ready" sign and did nothing. A failed or stalled try is now made again (three
  tries), then a bar says the sounds didn't load, with a Try again button; tapping
  play while they load says so (`js/soundLoading.js`, `oneTimeInitializeMidi` in
  `js/groove_utils.js`).
- A section's last ending (2nd time...) had its bracket run on over the next section,
  up to the next double bar: it now stops at the ending's end, open as a last ending's
  is (`!rbstop!` on its bar line, `withEndingMarks` in `js/groove_writer.js`).

## 2026-11-07 — The cursor follows rests

- While the editor plays, the cursor carries on through rests instead of waiting on
  the last note: a silent cursor marker on every grid note with nothing on it
  (`restMarkers` in `js/groove_writer.js`, the marker the click-only bars already
  had), and the sheet music lights the rest written there (`js/restCursor.js`: the
  rests abc2svg draws, noted as it draws them, nothing added to the music). Downloads
  and embeds play exactly as before.
- With the key to the drum symbols shown, the cursor lit the key instead of the
  music: it now counts the key's 18 notes (it counted 15, `js/groove_utils.js`).

## 2026-11-07 — A beat of six 16th-note triplets as a six

- A beat whose two 8ths both need a group of three (a run of six, or notes inside
  both) is written as one group of six again, as it is read; a three and an 8th note
  stay as they are (`sextupletInThrees` in `js/abcNotation.js`). What plays is
  unchanged.

## 2026-11-07 — Sections A to Z, and numbered (A1, A2...)

- A groove's sections can have any letter from A to Z (A to F before), and a number
  for versions of a section, A1 to A12, chosen with a chip beside the letter
  (`js/sections.js`, `js/viewHtml.js`, `js/groove_writer.js`). The form takes them
  ("A1, A2, B, A1"), and so does Practise bars ("A2"; "A" with numbered A sections
  practises them all). Links keep a letter's sections as before ("A1-2x4") and write
  a numbered one with a colon ("A2:5-6x2", `Form=A1-A2-B`); old links read the same.

## 2026-11-07 — 16th-note triplets written in threes

- 16th-note triplets (and sextuplet beats on the Mixed and fine grids) are written an
  8th note at a time: a group of three, an 8th note when only its first note plays,
  or an 8th rest, so "1 a li &" reads as three and an 8th, and a run of six as two
  threes, not one group of six with rests (`sextupletInThrees` in
  `js/abcNotation.js`). With every note counted each beat keeps its six notes or
  rests, so no count is crowded over a quarter or an 8th note, and such bars get a
  line each (`everyNoteCounted`, `js/groove_writer.js`). What plays is unchanged.

## 2026-11-06 — 1st and 2nd time endings

- In a section of a groove that plays more than once, each bar after its first can be
  marked to play every time, or only the 1st, 2nd... time through: the section's last
  bars so marked are its endings, played only that time (`js/sections.js`,
  `js/groove_writer.js`, `js/viewHtml.js`). The music writes them with the usual
  brackets ("1.", "2."), a repeat sign after each ending but the last, and the bars
  numbered straight on through them. Links carry them as `Endings=8:1,9-10:2`
  (`js/urlSerialization.js`, `js/grooveData.js`); grooves without them are unchanged.

## 2026-11-06 — The groove page's trade bars, as the alphabet's

- Choosing "Trade" on the groove page now adds the trade bars after the groove's
  bars (copies of its first bar), instead of making its last bars the trade bars;
  fewer trade bars removes the last ones if still untouched copies, and keeps any
  written in as bars of the groove. With trade bars the music is written out as it
  plays, as the alphabet's: the trade bars before or after every bar, each bar
  between repeat signs with how many times under it (`js/groove_writer.js`).

## 2026-11-05 — Play each bar and Trade on the groove page

- A groove of two or more bars has the alphabet's "Play each bar" (×1 to ×16), rep
  counter switch and "Trade" over its music: every bar plays so many times before
  the next, and the groove's last bars (1 to 4, marked "Trade") play so many times
  before or after each of the others (`js/groove_writer.js`, `js/viewHtml.js`,
  `css/infinity_layout.css`, `css/infinity_theme.css`, `index.html`). The music is
  written once, headed with how it plays; the rep counter shows the bar and its
  time through. Links carry them as `PlayEach=` and `Trade=` without `Perm=`
  (`js/practiceSettings.js`); grooves without them play as before.

## 2026-10-29 — Chapters in the triplet alphabet

- The alphabet in 1/8 triplets (x/4 bars of an even number of beats, and 4/4 in the
  Mixed setting) has two chapters, picked next to "Chapters" in the Alphabet
  Options. Chapter 1, "swung 8ths over 2 beats", is the 8th alphabet over two beats
  (its 15 figures) on the 1st and 3rd notes of each triplet, a bar a figure, its
  rhythms ticked off one by one or a part at a time; chapter 2, "the triplet
  alphabet", is the groups as before (`js/permutations.js`, `js/viewHtml.js`,
  `js/groove_writer.js`). Links say `PermChapter=1` for chapter 1; links without
  it play as they did.

## 2026-10-27 — Chapter 3's name

- The 32nd chapters: chapter 3 is now called "the alphabet as pairs, the 16ths
  filled in" (it was "fill-ins on the 16ths"), as it is chapter 2's rhythms in
  the same order with the other 16ths filled in (`js/permutations.js`). What it
  plays, and links to it, are unchanged.

## 2026-10-27 — Room for 32nd-note counts on a phone

- With a count over 32nd notes, a bar alone on its line (a phone's) now gets at
  least 90 units of the page a quarter note, so two-letter counts ("la ba") no
  longer run together; the bar is drawn a little smaller on the screen
  (`countRoom` and `musicLayout` in `js/abcNotation.js`, `js/groove_writer.js`).
  Desktops, already wider, and every other bar are drawn as before.

## 2026-10-27 — The sheet music's font on every device

- The sheet music is written in Calibri, which phones and Macs don't have: they
  put a much wider font in its place (or a serif one), so the counts crowded
  together over 32nd notes. Scribe now carries Carlito, a free font with
  Calibri's exact letter widths (SIL Open Font License, `fonts/carlito/`), and
  uses it wherever Calibri isn't installed (`css/groove_display.css`,
  `css/groove_display_orange.css`). The music itself is unchanged.

## 2026-10-27 — Counts centred over their notes

- Sheet music: the counts (and stickings) were written starting at their note
  and running to the right, the way the music engine places chord names, so each
  sat a little after its note; over 32nd notes they ran into one another and a
  beat's number looked as if it belonged between the last "ba" and the beat.
  Each is now centred over its own note (`centredChordTexts` in
  `js/abcNotation.js`, from where the engine reports writing it,
  `js/groove_utils.js`). Over 32nd notes, the bold counts of "Rhythm in bold" are
  now as small as the others (`js/countModes.js`), so a bar of them fits a phone.

## 2026-10-27 — Flams at the start of a line

- Sheet music: a line starting with a flam, drag or ruff (on a phone, where the
  bars go on more lines) made the music engine fail to draw anything ("Cannot
  read properties of null"). The engine looks for the symbol before the line's
  first note to place the bar number, and grace notes in the hands voice have
  none. Such music is now drawn again with that line's bar number written in
  where the engine would have put it (`js/lineStartNumbers.js`,
  `js/groove_utils.js`); the engine itself is unchanged, and all other music is
  drawn exactly as before.

## 2026-10-27 — 32nds and triplets in one groove

- Notes beat by beat: any beat of any bar can have any notes. Before, a beat of
  32nds and a beat of triplets couldn't be in the same groove (with triplets in
  one bar, 32nds were greyed out in every other). Such a groove now goes on a
  finer grid (`Div=96`, 24 slots to a quarter note; `js/beatNotes.js`,
  `js/musicMath.js`), and back to the Mixed or 32nds grid as soon as it no
  longer has both. Each bar is written as before (a bar without both, to the
  byte; `js/abcNotation.js`), and the sound, counting, cursor, links, the
  Alphabet's trade bars and embedded grooves follow (`js/midiFile.js`,
  `js/urlSerialization.js`, `js/barMeters.js`, `js/groove_writer.js`,
  `js/groove_utils.js`). With swing, beats of 8ths and 16ths on the 32nds grid
  now swing as they do in Mixed.

## 2026-10-26 — Trade bars with notes of their own

- The Alphabet's trade bars can have any notes, beat by beat: a beat of a trade
  bar in 16ths, 32nds or triplets no longer turns the whole Alphabet into the
  Mixed note setting (its figures had become 8th-note triplets written as 12-
  tuplets). The Alphabet keeps its own note setting, taken from its ostinato
  bars (`alphabetDivision` in `js/groove_writer.js`); its figures are placed on
  the finer grid (`notesInBarOfSize` in `js/permutations.js`) and every bar is
  written and played with its own beats, so the run sounds exactly as before.
  The Notes buttons, and a beat of an ostinato bar, set the Alphabet's notes and
  leave the trade bars' alone; trade bars back in the Alphabet's notes (or
  removed) return the plain note setting. Links keep it all.

## 2026-10-26 — Accents and counts level at the start of a line

- Sheet music: the music engine kept room over a line's first note for the bar
  number starting the line, which the editor then moves by the clef. That pushed
  the first note's accent (from bar 10 on), its count ("1", on a wide page) and
  the line's whole row of counts up above the rest, and made those lines taller.
  The engine is now given no bar number at a line's start, and the editor writes
  each one in afterwards where the engine would have put it
  (`js/lineStartNumbers.js`, through the engine's own `get_abcmodel` hook; the
  engine itself is unchanged). Every line's accents and counts now sit in the same
  rows. Downloads and embedded grooves draw their bar numbers as before.

## 2026-10-26 — Every 32nd rhythm, in chapters

- The alphabet in 1/32 notes has every rhythm a beat of 32nds can have (255),
  in 15 chapters built on the 16th alphabet (`thirtySecondChapters` in
  `js/permutations.js`). Chapter 1 is the 16th alphabet over half a beat (the
  1/32 groups, as one page); chapter 2 is it over the whole beat with every 16th
  played as two 32nds. The chapters after play each 16th of a figure as a 16th,
  a pair or the off-beat 32nd: fill-ins (16ths and pairs) first, then the
  alphabet as 16ths and on the off-beat 32nds, then those mixed in. "32nd
  chapters" in the Alphabet Options picks one (or all) to play instead of the
  ticked groups, a bar a rhythm; its rhythms can be unticked one by one or a part
  at a time. Links carry it as `PermChapter=3&PermPick=1-4,7`, outside `PermSet`,
  so older links keep their ticks.
- Sheet music: a note (or rest) lasting five 32nds was drawn as a triple-dotted
  quarter. Notes abc2svg can't draw as one are now written up to the next 8th
  (or 16th) of the bar, then rests (`drawnLengths` in `js/abcNotation.js`): an 8th
  and a 32nd rest, a dotted 16th and a 16th rest, and so on.
- A long alphabet run built its MIDI in one call that browsers refuse past about
  64 KB (iPhones) or 125 KB (Chrome), so it didn't play. The same bytes are now
  turned into the file a piece at a time (`codesToString` in `js/midiFile.js`).

## 2026-10-25 — Loop some bars of the song

- Playing along, "Loop bars 17 to 24" (typed, or dragged across the song's wave,
  snapped to bar lines) plays just those bars of the song round and round. The
  groove starts on the loop's first bar (a count-in over the bar before) and
  comes round with it, so its grooves and fills land in the same places every
  time; the pop-up says how the groove's bars fit the loop. The song's place is
  counted on as if it played straight through and comes round to the loop's
  start at its end (`loopedPosition` in `js/playAlong.js`), so the drums stay on
  its bars through any speed changes. The join falls on the loop's first hit
  when there's one within 6 ms of its start (`loopSeam`). Played like a record,
  the browser loops the song itself; keeping its pitch, the stretcher's windows
  never reach past the loop's end or back before its start (`js/timeStretch.js`),
  and the loop's first hit is placed exactly each time round. Saved per song and
  in links (`SongLoop=17-24`); Listen plays the loop on its own.

## 2026-10-25 — A slower song keeps its pitch

- Playing along, the song keeps its pitch at any speed (the "Keep the song's
  pitch" box, on unless switched off on the device): a phase vocoder of our own
  (`js/timeStretch.js`): windows of about 46 ms, identity phase locking, and a
  phase reset at each drum hit, whose window is placed so the hit lands exactly
  on time; the windows before it leave it out, so there's no flam before it.
  Each window's place in the song comes from the same time map as the drums, so
  the song can't drift from them through any number of speed changes. The song
  is stretched half a second ahead in pieces played one after another on the
  audio clock (`js/playAlong.js` `createStretchedSongPlayer`); a speed change in
  what's already made makes it again from there. At the song's own speed it
  comes out untouched. Starting at bar 1, the song starts 50 ms before it, so
  its first hit is whole.

## 2026-10-25 — Playing along with a song

- Options → Play along with a song: a song from the player's device (never
  uploaded) plays with the groove, the drums coming in on its bar 1, starting
  there or at the song's intro. The song's tempo is typed or tapped; bar 1 is
  tapped while it plays, or clicked on its wave (it moves to the hit there), and
  nudged 10 ms at a time, heard straight away while playing. Song and drum
  volumes; the song's name in the play bar. This device remembers each song's
  settings, and a link carries the song's name, tempo, bar 1 and start
  (`Song=`, `SongBPM=`, `SongBar1=`, `SongStart=intro`, with the practice
  settings) (`js/playAlongPanel.js`, `js/practiceSettings.js`, `index.html`).
- While a song is loaded, a steady clock plays the rounds in place of MIDI.js's
  player (which places its notes a chunk at a time from whenever a timer fires,
  and wanders a few ms each round): every note goes on the audio clock from one
  fixed start, a moment ahead of time; each round starts exactly where the one
  before ends, Scribe hearing that a round has ended a moment early so it can
  build the next. Every round's first bar plays its blank tick early, so every
  bar is on the song's beat. The song speeds up and slows down with the groove's
  tempo (a speed-up, a tempo change at the next bar line) (`js/playAlong.js`; `js/groove_utils.js` plays through it while a song is
  on). Without a song nothing changes.

## 2026-10-24 — The alphabet written out as it plays

- With trade bars or an order of its own, the alphabet's music is written out
  as it plays (each bar in turn, its trade bars before or after it, between
  repeat signs with ×N under them), so it reads straight on and the cursor
  never jumps back to the top. The figures keep their numbers; trade bars show
  none (numbered from 9000, left off by `engravedMusic`). A repeat starts on
  the bar line before it (abc2svg gives a set bar number to the next bar line
  it reads) and needs no sign at the music's start (`js/groove_writer.js`
  `runAsPlayedABC`, `js/abcNotation.js`). Plain runs are written as before.

## 2026-10-24 — The alphabet in an order; trade bars; Clear notes or everything

- With the alphabet on, the Practise bars box plays the bars in the order typed,
  as many times as each says: "1 2 1 3", "1x4 2x2 1x4 3", "1-4x2", "1-4 1-4 7",
  "6-3". The music writes each bar once with "Order: ..." over it; playback,
  the cursor, the rep counter, the practice timer, speed-up and tempo changes
  follow it. A plain list plays as before. Links: `PermBars=1x4_2x2_1x4_3`
  (`js/permutations.js` `parseBarOrder`, `js/practiceSettings.js`,
  `js/groove_writer.js`).
- Trade bars: a "Trade" choice in the Alphabet Options adds 1-4 bars after the
  ostinato's (copies of the groove's first bar to start, every line shown),
  played ×1-×8 before or after each bar of the run, for time-and-fill drills.
  The music writes them once, first, under "Trade". Links: `Trade=1x3`
  (`a`: after) (`js/groove_writer.js`, `js/viewHtml.js`, `js/abcNotation.js`,
  `js/practiceSettings.js`, `css/infinity_layout.css`). The grid hides the
  figures' line bar by bar, so it stays hidden after a bar is added or removed.
- Clear all offers "Clear the notes" (as before) or "Clear everything": the
  notes, sections, form, bars to practise and the alphabet's order and trade
  bars (`index.html`, `js/groove_writer.js`).

## 2026-10-24 — Music spacing for all the music

- "Music spacing" (Options) now spaces all the music, grooves and the alphabet:
  narrower bars put more on a line (down to a quarter as wide, four times as
  many, drawn smaller when their notes need it, e.g. 32nds or Mixed, for looking
  over a piece or a big screen), wider ones fewer, as far as one a line; every
  bar as wide, a line of fewer centred. At 100% the music is laid out as before
  (`js/abcNotation.js` `spacedLayout` / `spacedLines`, `js/permutations.js`,
  `js/groove_writer.js`, `index.html`). A practised alphabet's last line takes
  the line before's spacing (abc2svg turned down the `%%stretchlast 0` it was
  given): one golden-master exercise is updated for it.

## 2026-10-24 — Section letters as rehearsal marks; bar numbers by the stave

- A section's letter in the music is bold, in a round-cornered box, as a
  score's rehearsal marks are; how many times it plays (×4) goes under its end
  repeat sign instead of beside the letter (`js/groove_writer.js`,
  `js/abcNotation.js`).
- A bar number starting a line sits by the clef just over the stave, no longer
  up over the first note's stem, out of the way of the section letters. The
  golden master's music with such numbers is updated for it: only those
  numbers moved (`js/abcNotation.js` `engravedMusic`).

## 2026-10-24 — A form for the sections (ABAC)

- Once a groove has sections, a "Form" box above the bars takes the order they
  play: "ABAC", or "ABCA ABCA" (a space between groups). Each letter plays its
  section as many times as its chip says; empty, the sections play in order as
  before. The music writes each section once, with "Form: A B A C" under the
  title. Links carry it as "Form=ABCA-ABCA" (`js/sections.js`,
  `js/grooveData.js`, `js/urlSerialization.js`, `js/groove_writer.js`,
  `index.html`, `css/infinity_layout.css`).

## 2026-10-24 — "Play each bar", larger; moderate practised bars; Music spacing

- The alphabet's "Play each" is now "Play each bar", and its ×1 box is larger
  and bolder, easier to see (`js/viewHtml.js`, `css/infinity_layout.css`).
- Practising some bars of the alphabet, the bars are written in one run of
  lines (each group's name over its first bar), two a line on a laptop, every
  bar as wide and no wider than a moderate bar, so a big screen no longer
  stretches one bar across the page; a bar alone is centred. The golden
  master's two practised-bars exercises are updated for it (their playback is
  unchanged) (`js/abcNotation.js`, `js/permutations.js`, `js/groove_writer.js`).
- "Music spacing" in the Options menu: a slider for how wide those bars are
  drawn (narrower, more a line; wider, as far as one a line as wide as the
  page). Each device remembers it (`index.html`, `js/groove_writer.js`, the
  pop-up styles in `css/`).

## 2026-10-24 — Practised alphabet bars all one size; a clearer Section chip; keep the phrase or the timing

- A switch after the Notes buttons (on a phone, at the foot of the Notes menu)
  chooses what a change of Notes does: "Keep: phrase" (to start with) keeps the
  notes in order across the bars for every change (a sticking played as 8ths,
  then 16ths, then triplets), as triplets already did; "Keep: timing" leaves
  them where they are in the beat (16ths to 32nds for room for fills). Between
  triplets and straight notes the phrase is always kept; Mixed, the beat menus
  and an alphabet exercise's ostinato always keep the timing. Each device remembers its choice
  (`js/groove_writer.js`, `index.html`, `css/infinity_layout.css`).

- Practising some bars of the alphabet, the music writes each on a line of its
  own, all as wide as the page, so they read alike (a bar alone on a line used
  to be stretched across the page and the last one left narrow). The golden
  master's two practised-bars exercises are updated for it (their playback is
  unchanged) (`js/groove_writer.js`).
- The empty Section chip on a bar card is in the sections' amber, so it's
  easier to spot (`css/infinity_layout.css`).

## 2026-10-23 — Triplets keep the phrase; erase one bar; copy notes between tabs

- Changing the Notes setting between triplets and straight notes no longer
  starts again from the default groove: the notes keep their order, slot after
  slot, the phrase played through the new setting, as a new time signature
  already does. A 3/4 groove of 16ths changed to 4/4 and then to 8th triplets
  has each 12-note bar back in a bar of its own. The bars stay as many (cut at
  the end, rests to fill); Mixed and 32nds go by way of 16ths, keeping the
  notes' time. One undo.
- An eraser at the top of each bar clears just that bar's notes (flams and
  diddles too); its time signature, beats and section stay.
- Notes copied with Shift + drag (or Select) paste into another tab or window,
  and on the site's other address, by way of the device clipboard and this
  site's storage (the newer copy); into another note setting they keep their
  time where the grids line up (`blockInDivision` in `js/noteBlocks.js`).
  Ctrl / ⌘ + V uses the paste itself (no clipboard permission needed); the Paste
  button uses this site's copy if the clipboard doesn't answer
  (`js/groove_writer.js`, `js/viewHtml.js`, `css/infinity_layout.css`,
  `gscribe_help.html`).

## 2026-10-23 — Sections; bar numbers

- **Sections.** Each bar card has a Section chip next to its number: bars in a
  row with the same letter are one section (A for 2 bars of paradiddles, B for
  2 bars of doubles), and a section's first bar says how many times it plays
  (×1 to ×16). The groove plays the form round and round (A ×4, then B ×2);
  bars without a letter play once where they are. The music writes each
  section once with its letter, how many times, and repeat signs; the cursor
  and the grid's highlight follow the playing. The practice timer, speed-up,
  groove / click bars and tempo changes go by the bars as they play. Practise
  bars takes a section's letter ("B"). In links as `Sections=A1-2x4,B3-4x2`;
  sections stay with their bars as bars are added, copied or removed. The new
  `js/sections.js` works out the sections and the playing order;
  `js/groove_writer.js`, `js/viewHtml.js`, `js/urlSerialization.js`,
  `js/grooveData.js`, `js/practiceSettings.js` (`PlayBars=B`),
  `css/infinity_layout.css`, `index.html`, `gscribe_help.html`.
- **Bar numbers** in the music of a groove of 2 or more bars (on every bar after
  the first, as the alphabet's are).
- Adding a bar, or a copy of one, no longer scrolls the page down to the grid:
  it stays where it is, on the music (`js/groove_writer.js`).

## 2026-10-23 — Practise bars: just those bars in the music, one box

- Practising some bars of a groove, the music shows just those bars, headed
  "Bars 1-2" and numbered as in the whole groove (the music's cursor follows
  them), as the alphabet's practised bars already were; the grid still shows
  every bar, the others greyed out. Empty the box and the whole groove is back.
- The alphabet's "Practise bars" box is now the play bar's: the same box in the
  same place, for the run's bars while the alphabet is on (still `PermBars=` in
  links) and the groove's otherwise (`PlayBars=`) (`js/groove_writer.js`,
  `js/viewHtml.js`, `css/infinity_layout.css`, `gscribe_help.html`).

## 2026-10-23 — 32nds beat by beat

- The Notes menu of each beat (the row of beats over a bar) has **32nds**, so a
  groove of 16ths can have a 32nd-note fill on one beat. 32nd notes don't fit
  the Mixed grid (12 slots a beat), so a groove with a beat of them goes on the
  32nds grid instead, with beats of their own (`Div=32&Beats=sssd`: 8 slots a
  beat; 8ths, 16ths or 32nds on each). The grid shows only each beat's notes,
  the music writes 16ths as 16ths, and the counting follows each beat ("1 e & a"
  for 16ths, "1 a li bi & a la ba" for 32nds). It plays exactly as the 32nds note
  setting does. 32nds and triplets can't share a groove: the menu greys out the
  ones that don't fit. Changing between the two grids goes by way of 16ths, so
  the notes stay where they are; the toolbar shows Mixed; the alphabet is off for
  these grooves. Choosing a beat's notes now closes the menu straight away, and
  muted lines stay muted (`js/beatNotes.js`, `js/groove_writer.js`,
  `js/abcNotation.js`, `js/midiFile.js`, `js/urlSerialization.js`,
  `js/grooveData.js`, `gscribe_help.html`).

## 2026-10-22 — Practising some bars of a groove

- A **Practise bars** box in the play bar (**Bars** on a phone) for a groove of
  2 or more bars: type a bar, a run or a list (`1-2`, `3`, `2, 5`) and only
  those bars play, round and round, so a student can learn a section bar by
  bar (`1-2`, then `1-3`...). The music still shows the whole groove; the grid
  greys out the bars that don't play, and its highlight and the music's cursor
  follow the bars that do. The practice timer, speed-up and groove / click bars
  count just those bars. In the link as `PlayBars=1-2` with the other practice
  settings (`js/practiceSettings.js`, `js/groove_writer.js`, `js/viewHtml.js`,
  `css/infinity_layout.css`, `gscribe_help.html`).
- The bars to practise (here and in the alphabet's box) can be parted with
  spaces as well as commas, and `3 to 6` or `3–6` is a range; both boxes use
  the usual keyboard, as an iPhone's number pad has no dash (`js/permutations.js`,
  `js/viewHtml.js`).
- On a phone the practice timer's status sits under the time played, leaving
  room for the box (`js/groove_writer.js`, `css/infinity_layout.css`).

## 2026-10-22 — Copying some notes

- Hold Shift (or ⌘ on a Mac) and drag a box over the grid to select notes: any
  lines, any notes, in one bar or across bars. Ctrl / ⌘ + C (or the Copy button
  of the bar that appears) copies them; a Shift-click picks the note where the
  copy starts and Ctrl / ⌘ + V (or Paste) puts it there, in its own lines,
  replacing what's there (rests included, with accents, flams and diddles) and
  keeping its shape across bars; other lines stay. One undo takes it back. On
  touch screens a **Select** button (next to Articulations) makes a finger do
  the same: drag, Copy, tap where, Paste, Done. Shift because Ctrl + moving over
  notes already turns them on (an original shortcut, kept). The copying and
  pasting are in the new `js/noteBlocks.js` (the kick line holds the kick and the
  hi-hat foot rows, kept apart); `js/groove_writer.js`, `js/main.js`,
  `index.html`, `css/infinity_layout.css`, `gscribe_help.html`.

## 2026-10-22 — The Alphabet

- Infinity Drumming's students know the permutations as the Alphabet, so that's
  what the app calls them: the header button ("ABC Alphabet"), its menu ("Kick
  Alphabet", "Snare Alphabet"), the options panel ("Alphabet Options"), its
  messages, the Save & Share note and the help, whose section is "The Alphabet
  (permutations)". Links and the code keep "permutation" (`Perm=...`), so every
  link opens as before (`index.html`, `js/viewHtml.js`, `js/groove_writer.js`,
  `gscribe_help.html`).

## 2026-10-22 — Typing a tempo, tempo changes while playing, the rep counter

- The BPM number in the play bar looks like the box it is: tap it and type a
  tempo (a number keypad on phones; Enter or Done sets it, Esc puts it back). It
  keeps to the slider's 30-300; anything that isn't a number puts the tempo
  back (letters used to send it to 165, and 500 showed 500 at 300 bpm)
  (`js/groove_utils.js`, `css/infinity_layout.css`).
- A tempo change while playing is heard from the next bar line. Each time round
  plays from one MIDI file, and a whole permutation run is one round, so a new
  tempo used to wait for the run to end (minutes). Now, once the slider or the box
  settles, the round is built again at the new tempo and just after the last note
  before the next bar line the player carries on in it from the same place: no
  note is cut, played twice or moved but those after the line (the sums are in
  the new `js/tempoSwitch.js`; `js/groove_utils.js`, `js/groove_writer.js`). The
  count-in and the practice timer's last round take it when they end, as before.
- Permutations: **Play each** goes up to ×16 (it was 1, 2, 3, 4, 6, 8; links
  already allowed 16), and a **Rep counter** switch next to it shows, just above
  the play bar while the permutation plays, the bar of the music and the time
  through it ("Bar 7 · Rep 2 of 4", "· ostinato 2/3" over a multi-bar ostinato).
  The device remembers the switch; it isn't one of the figures' ticks, so links
  are unchanged (`js/viewHtml.js`, `js/groove_writer.js`, `gscribe_help.html`).

## 2026-10-22 — Save & Share on phones

- The pop-ups (Save & Share, the time signature, speed-up, practice timer,
  groove / click bars, flams, cursor timing and title boxes) end at the bottom
  of the screen and scroll inside when they hold more: on a phone the bottom of
  Save & Share (Save to My Grooves, WhatsApp, Email, Print, MIDI) was off the
  screen with no way to reach it. On phones and short screens Save & Share
  opens just below the header, over the toolbar, to show more of it at once
  (`css/infinity_layout.css`).

## 2026-10-21 — Permutations in more time signatures; 5-bar ostinatos

- Permutations work outside 4/4 where the figures fit the beats: x/4 bars
  (2/4, 3/4, 5/4, 7/4...) in 1/16 notes, 1/32 notes and both triplet settings,
  the 4/4 figures beat by beat, and in 1/8 notes with an even number of beats
  (the 1/8 figures last two beats); compound x/8 bars (3/8, 6/8, 9/8, 12/8,
  15/8) in 1/8 and 1/16 notes, with the 1/8 and 1/16 triplet figures over each
  dotted-quarter beat (the 1/8 ones named by the x/8 count: "Singles on 2").
  The cross-rhythms (every 2nd / 4th note) are only there when they come round
  evenly in the bar. 5/8, 7/8 and other bars of uneven beats, x/16 and mixed
  time signatures have none, and the Permutations button stays dimmed there.
  "Simplify multiple kicks" stays a 4/4 option (`js/permutations.js`,
  `js/groove_writer.js`).
- A permutation's swing goes by the bar's 16ths (12 in 3/4) as a groove's does,
  rather than 16 a bar; changing to a time signature with the same figures
  keeps the ticked figures (a bar added to the ostinato already did). If
  abc2svg can't write out a very long run, the page says so instead of
  breaking, and it still plays.
- The ostinato can be up to 5 bars (was 4): room for 5-note groupings to come
  round over the bar lines in 16ths.
- 4/4 permutations play and look exactly as before (the golden master's
  permutation exercises are unchanged); six more pin down a 5-bar ostinato and
  permutations in 3/4, 6/8, 12/8, 5/4 and 2/4 (`tests-e2e/`).
- Older links open exactly as before: a link's ostinato is in it as
  `Ostinato=2` (written past one bar only), and a permutation link without it
  plays bar 1 and closes any other bars, as before October 2026 (a bar added
  after choosing a permutation used to be left out). Over 50 links of the kinds
  the live version writes (every permutation, note setting and practice
  setting, Ollie's routine among them) open the same in both versions: the
  same link, music, playback, cursor and options (`js/practiceSettings.js`,
  `js/groove_writer.js`).

## 2026-10-21 — Permutations over a multi-bar ostinato

- A permutation plays over the groove's first bars, up to 4 (its ostinato),
  instead of bar 1 only: every figure over each bar of it, and **Play each**
  counts the times through the ostinato (×2 with a 2-bar ostinato gives each
  figure 4 bars). Choosing a permutation closes the bars after the 4th (it
  used to close all but the first), and with a permutation on no bar can be
  added past the 4th.
- The music writes each figure once over the ostinato's bars, each bar
  numbered with its figure (the number "Practise bars" takes); the sound, the
  cursor, the grid's highlight, groove / click bars, the practice timer and
  the speed-up follow the run bar by bar. Each bar keeps its swing / straight
  switch and muted lines, and fat back follows each bar's snare
  (`js/groove_writer.js`, `js/permutations.js`, `gscribe_help.html`).
- One-bar permutations play and look exactly as before. The golden master
  now covers permutations: eight exercises (Ollie's routine among them) pin
  down their music, the MIDI of their first rounds and where the cursor and
  the grid's highlight are, before and after; three more do the same for
  ostinatos of 2, 3 and 4 bars (`tests-e2e/`).
- Long music goes on the page much faster (a 4-bar ostinato with every 1/16
  triplet figure: 0.9 s instead of 12 s on a desktop). In "fullsvg" mode the
  bundled abc2svg writes every earlier line's glyph definitions (note heads,
  accents, clefs) again in each line, so the page held thousands of copies;
  the editor now puts each on the page once. A <use> took the first copy
  anyway, so the music is drawn exactly as before: of the golden master's 172
  snapshots, 18 changed, each to its old self minus the copies, and drawn pixel
  for pixel the same (`js/abcNotation.js`, `js/groove_writer.js`).

## 2026-10-21 — Fat back kick permutations

- **Fat back** in a kick permutation's options: every figure leaves the backbeat
  to the snare, with no kick wherever the groove's snare plays (normally 2 and
  4; its ghost notes aside, so kicks under them stay). The headings over the
  figures say "fat back". Saved in links as `FatBack=1`, its own setting, so
  the ticks of the figures (`PermSet`) and older links are as before
  (`js/permutations.js`, `js/groove_writer.js`, `js/viewHtml.js`,
  `js/practiceSettings.js`).
- The help's Permutations section is shown (since the original Groove Scribe
  it was hidden in an HTML comment, with the notes on practising some bars and
  on 1/16 triplets), with fat back, Simplify multiple kicks and Use Accent Grid
  (`gscribe_help.html`).

## 2026-10-21 — A copy of a bar right after it; copy and paste between windows

- **Add a copy** under every bar puts the bar again right after itself,
  wherever it is in the groove, with its time signature, swing / straight
  switch, beats and muted lines; the bars after it move along one. It is one
  step of undo (`js/groove_writer.js`, `js/viewHtml.js`,
  `css/infinity_layout.css`, `css/groove_writer_orange.css`,
  `gscribe_help.html`).
- A copied bar also goes on the device's clipboard (as "Infinity Scribe bar"
  and its data), so it pastes in any window: another browser, the home-screen
  app, a private tab, or the site's other address, each of which keeps its
  own storage, so pasting there had nothing to paste. A paste takes the newer
  of the clipboard's bar and this window's own copy, and uses its own copy
  when the clipboard can't be read (`js/groove_writer.js`).
- Muted lines stay with their bars when a bar is added, removed, copied or
  pasted (laying the grid out again used to unmute every bar), and each of
  those is one change of the link (`js/groove_writer.js`).

## 2026-10-21 — Dense bars one to a line on a phone; every count in triplet beats

- Two bars go on a line of music only when they fit (a note needs about 8px,
  10 with the count over it, a tenth more in triplets): on a phone, bars of
  16th triplets (and counted 16ths) now go one to a line instead of being
  squeezed until abc2svg broke them in the middle, losing their beams. A bar
  too wide even alone is drawn a little smaller, and if abc2svg still breaks a
  line in the middle of a bar the editor draws it wider (smaller) again. A
  desktop's lines are as before (`js/abcNotation.js`, `js/groove_writer.js`,
  `js/permutations.js`, `js/countModes.js`).
- "Every note" and the bold counts in 1/8 and 1/16 triplets count every note of
  a beat the music writes as a plain quarter, 8ths or 16ths ("2 a li & a la",
  not "2 &"): the counts are laid over the beat as written, as the click's
  count is (`js/abcNotation.js`, `js/countModes.js`).

## 2026-10-21 — The click's count keeps to the bars in triplet grooves

- In 1/8 and 1/16 triplets the music writes a beat of plain notes (a quarter,
  8ths, 16ths) shorter than a triplet beat, so "Count: the click" (which took
  every beat as a triplet beat) drifted out of the bars, most of all in
  permutations. The count is now written over each beat as the music writer
  laid it out, with its click syllables placed in that beat
  (`js/countModes.js`, `js/abcNotation.js`).

## 2026-10-21 — 32nd notes counted "1 a li bi & a la ba"

- 32nd notes are counted "1 a li bi & a la ba" (short for "1 ah lee bee & ah
  lah bah"), in smaller letters (11px; bold counts 14px and 11px), so a bar of
  them fits on one line on a phone instead of breaking in the middle of beat 3
  (`js/noteArrays.js`, `js/countModes.js`, `js/abcNotation.js`,
  `js/groove_writer.js`, `js/groove_utils.js`, `gscribe_help.html`).

## 2026-10-21 — Count: bold with ghosts; the click's count fixed in triplets

- **The click** count in 1/16 or 1/8 triplets (and permutations of them, where on
  a phone the music stopped redrawing and kept an old count) lines up with the
  notes: triplet bars are written half as long again, and the count now is too,
  with a (hidden) note on every note of the grid as the other counts have
  (`js/countModes.js`, `js/abcNotation.js`).

- **Bold with ghosts** in the Count menu: as "rhythm in bold", with ghost notes
  in bold too (the hi-hat / ride ostinato stays small and grey). Saved in links
  as Count=ghosts (`js/countModes.js`, `js/abcNotation.js`, `index.html`,
  `gscribe_help.html`).

## 2026-10-21 — Counting choices: every note, rhythm in bold, rhythm only, the click

- The **Count** menu (next to Click) replaces the Counting switch:
  - **Every note**: as the switch counted, each note of the note setting.
  - **Rhythm in bold**: every note, with the rhythm in bold and the rest small and
    grey. The rhythm is the kick, snare and toms (not ghost notes) and any accent;
    the hi-hat, crash and ride lines and the hi-hat foot are the ostinato. In a
    permutation, only the permuted line.
  - **Rhythm only**: just where something plays (every line), with the beat
    numbers always there, in brackets when nothing plays on them ("(3)").
  - **The click**: what the click plays, in its own subdivision ("1 & a" for
    triplets, "1 a li & a la" for sextuplets, "1 a" for swung 8ths, the beats
    when it is off), over any groove; it follows the click as it changes and
    replaces the stickings.
    Saved in links as Count=1 (every note), Count=bold, Count=rhythm or
    Count=click (`js/countModes.js`, `js/abcNotation.js`, `js/groove_writer.js`,
    `js/urlSerialization.js`, `js/grooveData.js`, `js/groove_utils.js`,
    `index.html`, `css/infinity_layout.css`, `gscribe_help.html`).

## 2026-10-21 — 1/16 triplets counted "1 a li & a la"

- Counting in 1/16 triplets (and 1/16-triplet beats in the Mixed setting) says
  each note of the beat, "1 a li & a la" (short for "1 ah lee & ah la"), instead
  of "1 & a 1 & a", which said the beat's number twice (`js/noteArrays.js`,
  `js/beatNotes.js`).

## 2026-10-21 — Every 1/16 triplet figure in the permutations

- In 1/16 triplets the permutation has every rhythm of hits on the 6 notes of a
  beat. New whole-beat figures, each on all 6 starting notes: **Single, gap,
  single**, **Double, gap, single**, **Double, 2 gaps, single** (which also gives
  single, gap, double), **Triple, gap, single**, **Quads**, **Fives** and **All
  six**. The list now runs from the whole-beat figures, a hit more at a time
  (each core figure followed by its "+ single" forms), to the ones that repeat
  inside the beat: **Singles / Doubles (twice a beat)**, then the cross-rhythms.
  The new figures start unticked, so a run with the menu's own ticks plays as
  before, and links made before keep their ticks (`js/permutations.js`,
  `js/groove_writer.js`, `gscribe_help.html`).

## 2026-10-21 — "Practise bars" follows as you type

- The permutation's **Practise bars** box takes effect as you type (once typing
  pauses for a moment), so emptying it brings the whole run back without pressing
  Enter; Enter or leaving the box still tidies it ("7-8,5" becomes "5, 7-8")
  (`js/groove_writer.js`, `js/viewHtml.js`).

## 2026-10-21 — Practise just some bars of a permutation

- A permutation's bars are numbered in the music, and **Practise bars** in the
  Permutation Options plays just the ones typed: "5", "3-6" or "2, 5, 9-10". The
  music shows only those, with their numbers in the whole run (the music's first
  bar, which has no bar number, says it in its heading). "Play each", the
  speed-up, the practice timer and groove / click bars all count just those bars.
  Saved in links as "PermBars" (`js/permutations.js`, `js/groove_writer.js`,
  `js/viewHtml.js`, `js/abcNotation.js`, `js/practiceSettings.js`,
  `css/infinity_layout.css`, `gscribe_help.html`).

## 2026-10-21 — Rim clicks on the toms

- Each tom's note menu has **Rim Click**: an x notehead on that tom's line in the
  music, an x in the tom's circle on the grid, and the cross-stick sound. In a link
  it is an "r" on the tom's line ("x" there stays a plain tom hit, as in older
  links). The rim click notes are written "_e", "_d", "_B", "_A" so they share no
  pitch with another drum's x notehead ("^d" would be the cow bell's "^D'")
  (`js/constants.js`, `js/abcNotation.js`, `js/noteArrays.js`, `js/gridState.js`,
  `js/groove_writer.js`, `js/midiFile.js`, `js/viewHtml.js`, `index.html`,
  `css/groove_writer_orange.css`, `gscribe_help.html`).

## 2026-10-20 — Speed up every so many bars: any number up to 999

- The speed-up's "every so many bars" is a box to type in, from 1 to 999 bars
  (was a slider from 4 to 64 in 4s), so it can wait for a whole permutation run,
  112 bars for example (`index.html`, `css/groove_writer_orange.css`,
  `js/groove_writer.js`, `js/practiceSettings.js`).

## 2026-10-20 — Send a whole exercise in a link

- A groove's link can carry its **practice settings**: the permutation (which
  figures are ticked, "Play each"), the auto speed-up (amount, every so many
  minutes or bars, only once, "Stop at"), count-in, the click's Solo and offset
  start, and muted lines, alongside the practice timer and groove / click bars it
  already carried. Only settings that are on go into the link, so plain grooves'
  links are unchanged, and older links open as before (`js/practiceSettings.js`,
  `js/urlSerialization.js`, `js/grooveData.js`, `js/groove_writer.js`).
- **Save & Share** has a clear **Include practice settings** box, ticked to start
  with; unticked, the shared link has just the groove. The address bar (and so
  undo and My Grooves) always keeps the settings (`index.html`,
  `css/infinity_layout.css`).
- An **Instructions** box in Save & Share: what the student should do. They go in
  the link and show in a card at the top of the page when it opens (as plain text),
  and print with the music.
- Changing one of these settings now updates the address bar straight away, like
  the notes, so undo never switches a setting off by surprise.

## 2026-10-16 — Up to 32 bars, and long grooves open faster

- A groove can have up to **32 bars** (was 10). Before, the editor let you add more
  bars than a link could hold, and a shared link quietly dropped the rest. Now
  the add-bar button gives way to a note at 32 bars (`js/constants.js`,
  `js/viewHtml.js`, `js/groove_writer.js`, `css/infinity_layout.css`).
- Long grooves open much faster: reading the grid back asked the whole page
  whether the tom, cymbal and sticking lines were shown for every single note; it
  now asks once. An 11-bar Mixed groove opens in about 1 second instead of 6
  (`js/groove_writer.js`).

## 2026-10-16 — Swing in the Mixed note setting

- Grooves in the **Mixed** note setting (notes beat by beat) can be swung: the
  swing slider no longer says "N/A". Beats of 8ths and 16ths swing exactly as
  the 8ths and 16ths settings do, regular or Brazilian; triplet and
  quarter-note-triplet beats play as written. Straight bars stay straight
  (`js/midiFile.js`, `js/groove_utils.js`, `gscribe_help.html`).

## 2026-10-15 — Heard on an iPhone set to silent

- On an iPhone with the ring/silent switch on silent, a groove played without a
  sound: Safari treats a web page's sound like a notification's. While a groove
  plays, Infinity Scribe now tells the browser it is music playback, so it is
  heard like a music app, silent switch or not (iOS 17 and later). Like a music
  app, pressing play pauses music playing in another app. When the groove stops
  the page goes back to the browser's default (`js/audioSession.js`,
  `js/groove_utils.js`).

## 2026-10-15 — Swing in 6/4

- Swing works in 6/4 grooves of 8ths or 16ths (and any bar of 12 or 24 notes
  that isn't triplets). When a groove opened, swing was allowed or not by how
  many notes a bar has, and 12 and 24 are the triplet counts, so those grooves
  showed "N/A" and played straight. It now goes by the note setting, as it does
  when the setting is changed (`js/groove_writer.js`, `js/groove_display.js`).

## 2026-10-13 — Shared links always open Infinity Scribe

- **Save & Share** no longer makes the original Groove Scribe's `gscribe.com`
  short links. They went through a Google link service that has shut down, and
  on iPhones they could open the original Groove Scribe instead of Infinity
  Scribe, so a groove's click bars went silent there. Share now gives the full
  Infinity Scribe link, or our own short link once the site is hosted with them;
  the "Short link" box is hidden while there are none (`js/groove_writer.js`).

## 2026-10-13 — The row of beats lines up with its notes

- Each beat's band in the row of beats now sits exactly over that beat's notes.
  The note rows leave a small space after every cell and the row of beats
  didn't, so the bands drifted left beat by beat, most in long bars like 6/8 and
  7/8 (`js/viewHtml.js`, `css/infinity_layout.css`).

## 2026-10-13 — Auto-scroll follows a repeat back to the start

- When a permutation (or any long groove) repeats and the cursor jumps back to
  the first bar, auto-scroll now scrolls back up to it. It used to check only
  the line of music the cursor was on, which was off screen by then, so it
  stayed put (`js/groove_utils.js`).

## 2026-10-12 — Diddles, more clicks, notes beat by beat, triplets in x/8, 32nd counts

- **Diddles (double strokes)** on every drum and cymbal: a note's menu has
  "Diddle (double stroke)", which plays the note as two strokes, each half as
  long as the note setting's notes (two 32nds for a 16th note, two 16th
  triplets for an 8th-note triplet); an accented note's second stroke is
  unaccented. The music shows one slash through the note's stem, written on a
  note exactly one grid note long so the slash always means double speed, and
  the grid a red slash on the note. A diddle rides in the note's ABC token
  ("!/!", `js/ornaments.js`), so it goes wherever notes go (bars, copy / paste,
  permutations, undo); links carry it on lines of its own (`SD`, `HD`, `KD`,
  `T1D`... with `d` on a note; `js/urlSerialization.js`); the second stroke is
  scheduled at its exact time (`js/midiFile.js`), and the music written by
  `js/abcNotation.js`.
- **More clicks**: the Click menu, now on every screen, adds triplets (3 a beat),
  sextuplets (6 a beat), swung 8ths, swung 16ths and dotted quarter notes for
  6/8 and 12/8. They are timed exactly, so they fit any groove, straight or
  triplet (`js/metronome.js`; `MetronomeFreq=12`, `24`, `8s`, `16s`, `4d` in
  links). The app never wrote `MetronomeFreq=12` before; it now means triplets.
- **Notes beat by beat**: a row of beats over each bar; tapping a beat chooses
  its notes: 8ths, 16ths, 8th triplets, 16th triplets, quarter-note triplets
  (over that beat and the next) or 32nd-note triplets, and in x/8 bars one 8th,
  two 16ths, a 16th-note triplet or 8th-note triplets over two 8th notes. The
  groove changes to the Mixed note setting; the grid shows only the notes each
  beat uses, and the music, sound, cursor and counting follow
  (`js/beatNotes.js`, `js/groove_writer.js`, `js/viewHtml.js`). Links carry
  each bar's beats (`Beats=ssqq,ssss`); older Mixed links get them from their
  notes. When every beat is the same again the groove goes back to that note
  setting. Copy / paste, adding and removing bars, bar time signatures and
  undo keep them. A beat of 8ths or 16ths is written and counted exactly as
  in the 8ths and 16ths settings (so older Mixed links now write, say, an 8th
  note where they wrote a 16th and a 16th rest). Mixed no longer shows a
  notice when chosen.
- **Triplets in x/8 time**: 16th triplets (and Mixed) in every x/8 bar, each
  8th note a group, beamed in the bar's classic groups (2+2+3 in 7/8); 8th
  triplets, three over every two 8th notes, in bars of whole quarter notes
  (6/8, 12/8...), counted "1 a & 3 a &" (`js/barMeters.js`,
  `js/abcNotation.js`, `js/noteArrays.js`).
- **32nd notes are counted "1 ah lee bee & ah lah bah"** (`js/noteArrays.js`).
- A menu opened near the bottom of a short screen stays wholly on it
  (`js/groove_utils.js`).

## 2026-10-11 — "Advanced Edit" is now "Articulations"

- The touch-screen button that makes a tap open a note's menu (accent, ghost
  note, open hi-hat, flam...) instead of turning the note on or off is now
  called **Articulations**, with a tooltip saying what it does (`js/main.js`);
  the help page explains it, and press and hold (`gscribe_help.html`).

## 2026-10-11 — Tap a menu's button again to close it; "ABC" permutations button

- Tapping the button that opened a menu closes it again: Grooves, Permutations,
  Help, the click's "..." options, Stickings, Download, the instrument labels and
  the note menus (`toggleContextMenu` in `js/groove_utils.js`), and the Save &
  Share and time signature panels (`js/groove_writer.js`). Tapping another
  button or note still switches straight to its menu.
- The permutations button's icon is now "ABC" (`index.html`), and the header's
  buttons sit a little closer on phones so it fits narrow ones
  (`css/infinity_layout.css`).

## 2026-10-11 — Phones get new versions straight away

- Every file the app page loads now carries the release version in its address
  (`?v=...`; the modules through an import map in `index.html`), so a phone never
  mixes files kept from an older version with a new one, and loads the new files
  as soon as it has the new page. `npm run stamp` (`scripts/stamp-version.mjs`)
  writes the version on `index.html` and in `version.json` for each release;
  `tests/version.test.js` checks they agree.
- A page left open checks `version.json` when it opens and whenever it comes back
  into view; if a newer version is live it shows "A new version of Infinity
  Scribe is ready" with an **Update** button, which reloads the page (the groove
  is kept: it is in the page's address) (`js/updateCheck.js`).

## 2026-10-11 — Phone toolbar fits on every phone

- On a phone held upright the toolbar's rows could be cut off at the top and
  bottom (narrower phones, and the touch-only "Advanced Edit" button made a
  third row). The toolbar now grows to fit its rows and the page below follows
  it (`js/main.js`); the rows keep a fixed order (time, notes, click; then the
  click's options, counting and the view switches); the selectors are as wide as
  the choice they show; and on phones "Student view" / "Advanced Edit" read
  "Student" / "Advanced" (`css/infinity_layout.css`).

## 2026-10-09 — Notes and Click selectors on phones

- On phones and narrow windows the rows of Notes buttons (8ths, 16ths, ...) and
  Metronome buttons (Off, Bar, 4th, ...) no longer scroll sideways: they are two
  selectors, "Notes: 16ths" and "Click: 4ths" (with a metronome icon), and the
  click's extra options are a "..." button. The toolbar takes two rows, with
  Counting and the Edit / Student view on the second. Desktop is unchanged
  (`index.html`, `css/infinity_layout.css`, `syncToolbarSelects` in `js/groove_writer.js`).

## 2026-10-09 — "Swing" / "Straight" above the counts

- With counting (or stickings) over the music, the "Swing" / "Straight" markings
  sat between the counts and the music, pushing some counts up out of line and
  spacing out the bar's first beat. They now go above the counts, on an invisible
  bar line at the start of the stickings voice (`addFeelMarking` in
  `js/abcNotation.js`). Without counts or stickings nothing changes.

## 2026-10-09 — phones: menus on screen, landscape

- Menus (Grooves, Help, Permutations, …) are kept fully on the screen; on a
  phone they used to open partly off the left edge.
- The swing slider shows on phones too: on its own line in the play bar on an
  upright phone, beside the tempo on a phone on its side (it was hidden on
  narrow screens).
- The "New in Infinity Scribe" feature list under the grid is gone (it took a lot
  of room); what's new is in the help page and in this file.
- "Total Play Time … repetitions" is a small badge just above the play bar (it
  sat on top of the credits); phones leave it out, the play bar has the time.
- Phone on its side (screens under 520px tall): the header and toolbar scroll away
  with the page, the play bar is slimmer and the credits come at the end, so the
  music and grid get nearly all the height.

## 2026-10-09 — our own short links (ready for Cloudflare Pages)

- New `functions/api/shorten.js` and `functions/s/[code].js`, Cloudflare Pages
  functions: **Save & Share** makes short links like
  `scribe.infinitydrumming.com/s/Ab3kP9xy`, kept in a KV namespace (`SHORT_LINKS`).
  The code comes from the groove's own link (the same groove always gets the same
  short link); only Infinity Scribe groove links are accepted; nothing about the
  person is stored. Tested on Cloudflare's local runtime (wrangler) and in
  `tests/shortLinks.test.js`.
- The app tries these first and falls back to the original Groove Scribe short
  links when they aren't there (GitHub Pages).
- Setting it up: `docs/CLOUDFLARE_SETUP.md`.

## 2026-10-09 — new layout, Save & Share, My Grooves, student view

- New `css/infinity_layout.css` (index.html only; the embed pages keep their look):
  a header (logo, Grooves, Permutations, Help, Undo, **Save & Share**), one
  toolbar (time signature, note setting, metronome, counting, view), the content
  as cards, the play bar pinned to the bottom of the window, and the credits in a
  small strip under it. Every control keeps its id and job. The music area is as
  wide as before, so the golden-master sheet music and MIDI are unchanged; the
  two whole-page smoke screenshots change.
- Bars wrap onto the next line when they don't fit (they used to run off the right
  of the screen). Each bar is a card headed "Bar 1", "Bar 2"... with its time
  signature, swing, copy, paste and remove buttons along the top. Notes that are on
  show in each drum's colour (hi-hat blue, snare amber, kick navy) by CSS over the
  editor's own black, which it still reads back.
- The groove's title, author and comment show in the header; clicking them opens
  a "Groove details" box with the Title, Author and Comment fields and the key
  switch (same ids), so they no longer sit between the music and the grid.
- The view switch is now **Student view** / **Edit**.
- **Save & Share** panel (the old share pop-up, same ids): "Your groove is saved
  in this link", Copy link, short link and embed code, **Save to My Grooves**,
  WhatsApp, Email, Print / PDF, MIDI file.
- New `js/myGrooves.js`: **My Grooves**, grooves saved in this browser's local
  storage, listed at the top of the Grooves menu.
- index.html now has a phone `viewport` setting, so phones get the narrow layout
  (icon-only header, scrolling toolbar, the grid scrolling sideways in its card)
  instead of a shrunken desktop page.

## 2026-10-09 — counting over the notes

- A **COUNTING** button writes the count over the notes ("1 e & a", "1 &", "1 & a"
  in triplets, "1 2 3" in 8th-note x/8 bars) using the stickings line's existing
  count symbol. A beat that has stickings keeps just its stickings. Links carry it
  as `Count=1`; it is off by default, so existing grooves are unchanged.
  (`addCounting` in `js/abcNotation.js`, `GrooveUtils.showCounts`.)

## 2026-10-09 — practice timer, and speed-up every so many bars

- New `js/practiceTimer.js`. **Practice timer** (Metronome Options): stop after a
  number of minutes or bars. Links carry it as `Practice=10m` or `Practice=16b`.
  The player shows what is left ("4:12 left", "12 bars left") and "Done!".
- Playback goes round a set of bars (the groove, a permutation, or a groove /
  click cycle), built again before each time round. When the practice ends inside
  the next time round, only its bars up to the end are built, then a crash and a
  kick on the next 1, so it stops right on the bar line (a minutes timer finishes
  the bar the time runs out in). `GrooveUtils.stopAtEndOfRound` stops the player
  at the end of that file.
- **Auto speed up** can step every so many bars (4 to 64) instead of minutes, e.g.
  5 bpm every 16 bars; "Keep increasing" and "Stop at" work as before. The minutes
  setting is unchanged.

## 2026-10-09 — Infinity Scribe icon

- New browser-tab, bookmark and home-screen icon: a navy "iS" with a white i and an
  amber S (`images/iscribe-icon-32/96/192/512.png`,
  `images/iscribe-apple-touch-icon.png`), in place of the GrooveScribe "g", on the
  app, help and about pages. The original icons stay in `images/`.

## 2026-10-09 — exact tempo

- Swung, triplet and Brazilian-swing grooves played about 1.5% fast: the MIDI
  library drops the fraction of every delta time (a triplet note is 10.67 ticks,
  written as 10). MIDI tracks are now made by `newExactTimeTrack()` in
  `js/midiFile.js`, which carries each fraction over to the next event, and a
  triplet note is exactly 128 / 12 ticks.
- Every bar after the first also lost one tick (the player's opening blank tick
  was taken back from every bar, not just the bar that added it), about 0.2% fast
  on any groove of more than one bar.
- Every bar now plays for exactly its own length (512 ticks for 4/4). The
  golden-master MIDI changed only in timing: the same notes, drums and volumes,
  each at most a few ticks later (`tests/groove_utils/tempo-accuracy.test.js`).

## 2026-10-08 — a time signature for each bar

- New `js/barMeters.js`. Each bar can have its own time signature, from a button
  under the bar (the TIME button still sets every bar). Links carry them as
  `BarSigs=4/4,2/4,4/4` only when the bars differ; grooves in one time signature
  are exactly as before (golden master unchanged).
- Every bar keeps the longest bar's number of note slots (the bar stride), so bar
  b still starts at b × stride everywhere; a shorter bar hides its extra slots on
  the grid, and they are always rests. Each bar's notes are written in links with
  only its own slots.
- Sheet music: an inline `[M:x/y]` in every voice where the time signature
  changes. Playback, metronome, count-in, cursor, groove / click bars (click bars
  as long as the bars they stand in for) follow each bar's length.
- Changing a bar's time signature keeps its notes from the start (cut off or with
  rests added); adding a bar copies the last bar's time signature; copy / paste
  between bars of different lengths keeps the notes in place.
- A note setting has to fit every bar (triplets only when every bar is x/4);
  permutations are only offered when every bar is 4/4.
- Classic beaming for x/8 bars, in the sheet music and the grid's spacing: 3/8 as
  one group of 3, 5/8 as 3+2, 7/8 as 2+2+3, 8/8 as 3+3+2 (and 10, 11, 13, 14/8),
  in 8th and 16th notes alike (`beamGroupEnds` in `js/musicMath.js`). 6/8, 9/8,
  12/8 and every x/4 bar beam as before.

## 2026-10-08 — flams, drags and ruffs on every drum

- New `js/ornaments.js`. A flam (1 grace note), drag (2) or ruff (3) can go on any
  note of the snare, the kick, the toms and the cymbal lines (hi-hat, crash, ride),
  from the note's right-click menu, with its grace notes on the same drum or on
  another (snare, kick, high / mid / floor tom, hi-hat). The note shows a small label.
- The ornament travels inside the note's ABC token as a grace group, like the
  snare flam always has, so it comes with the note through copy / paste, adding
  and removing bars, note-setting changes, permutations and undo. Links carry it
  on ornament lines next to each line (`SO`, `KO`, `HO`, `T1O`, `T2O`, `T4O`, `CO`, `RO`).
  Older links' snare flams and drags still load, and are written the new way.
- Playback (`js/midiFile.js`): the drums play the notes and the grace notes are
  added as separate soft hits a fixed number of milliseconds before their note,
  whatever the tempo. They are slipped in among the notes already written (only
  delta times are split), so no other note moves. A bar's first note takes its
  grace notes from the end of the previous bar; the groove's first note takes them
  from the end of the file (so they lead back in every loop), the end of the
  count-in, or a short lead-in when playing starts. Groove / click cycles end with
  the grace notes of the next cycle's first bar. The old recorded snare flam and
  drag sounds are no longer used.
- Metronome Options > "Flams, drags & ruffs": grace-note spacing (15–150 ms,
  default 30) and volume (default 40% of a normal hit), saved in the link as
  `GraceMs` / `GraceVol` only when changed. Drags and ruffs are spaced 1.5 times
  wider than flams (45 ms at the default), so each grace note is heard, like an
  open, even double stroke.
- Golden master: the four coverage grooves with snare flams / drags changed sound
  (their sheet music is unchanged); two new coverage grooves with ornaments.

## 2026-10-07 — groove / click numbers apply as you type

- The groove / click bar numbers now take effect as they are typed, not only on
  Done, so pressing Play with the pop-up still open (easy on a phone) plays the
  new numbers instead of the old ones.

## 2026-10-07 — screen stays on while playing

- New `js/screenWakeLock.js`: while a groove is playing, phones and tablets keep
  the screen on (Screen Wake Lock API, where the browser has it). It lets go on
  pause, stop or the end of the groove, and is asked for again if you switch
  back to the page while it is still playing.

## 2026-10-06 — Grooves menu scrolls again

- The colour theme had stopped the Grooves menu from scrolling (`overflow: hidden`
  for its rounded corners). It scrolls again; a new end-to-end test checks it.

## 2026-10-06 — footer feature list

- The "New in Infinity Scribe" line under the app lists everything added up to
  6 October 2026.

## 2026-10-06 — Infinity Drumming colours

- New `css/infinity_theme.css`, loaded last by `index.html`: navy, blue and amber
  from the Infinity Drumming brand palette, with high-contrast text throughout. The SCRIBE in the Infinity Scribe
  wordmark is now amber to match.
  The chosen metronome setting is a filled amber pill, the chosen note setting
  is blue with an amber edge, sliders fill in blue with an amber handle, and
  menus and pop-ups have rounded corners. Colours and spacing only; the music,
  playback and links are unchanged.

## 2026-10-06 — cursor through the silent bars

- With "Groove / click bars", the cursor now keeps moving through the groove (or
  the permutation) during the click-only bars, note by note at the same speed, so
  players can see exactly where they are while they play on without the groove.
  It is driven by silent marker notes (MIDI note 20, which has no sound) on every
  note of the grid in the click-only bars.
- A click-only bar is swung or straight like the bar it stands in for.

## 2026-10-05 (eighth update) — permutations with groove / click bars, count-in cursor

- Fixed: "Groove / click bars" didn't work with permutations: the whole
  permutation played before any click bars. Permutations now use the same
  bar-by-bar cycle as a normal groove (N permutation bars, M click-only bars,
  then on through the permutation).
- Fixed: during the count-in the cursor ran through the whole sheet music, so
  auto-scroll took the page to the bottom (and with a long permutation it stayed
  there). There is now no cursor and no scrolling during the count-in; it starts
  on the first note of the groove.
- The sheet-music cursor now also follows the groove / click cycle (it showed the
  wrong place when the cycle length differed from the groove's), and shows nothing
  during the click-only bars, like the grid.
- Fixed: choosing "Count it in" in the metronome Options raised an error (a
  call to a function that never existed, in the original Groove Scribe too), so
  the Options button didn't update.

## 2026-10-05 (seventh update) — playback cursor timing

- Fixed: the blue playback cursor could run ahead of the sound, typically by one
  subdivision on phones and Bluetooth speakers. It moved when each note was handed
  to the audio system, but the sound leaves the speaker later (the device's audio
  output latency). The cursor, on the grid and the sheet music, now waits for the
  latency the browser reports.
- New **Cursor timing** item in the metronome Options menu: a slider to nudge the
  cursor later or earlier until it lines up with what you hear on this device (for
  speakers whose latency the browser doesn't report). Each device remembers it.
- Fixed: with Brazilian swing, the early "a" of each beat was highlighted on the
  "&". The cursor now snaps to the note as written.

## 2026-10-05 (sixth update) — groove / click bars counted bar by bar

- Fixed: the "Groove / click bars" option always played the whole groove before
  the click bars, so a 4-bar groove with 3 groove bars + 1 click bar played all 4
  bars and then added a click bar (a 5-bar cycle). It now counts bar by bar: 3 + 1
  plays bars 1-3 and then the click bar in place of bar 4, every time round.
- The groove keeps its place through the click bars and comes back in on the bar
  it would have reached (a 2-bar groove with 3 + 2 plays 1 2 1, two click bars,
  then 2 1 2, ...). Straight bars stay straight, and the playing bar is still
  highlighted, with no highlight during the click bars. Permutations are unchanged.

## 2026-10-05 (fifth update) — speed-up target tempo

- **Target tempo for the metronome's Auto Speed Up:** tick "Stop at" and enter a
  tempo (clicking the box ticks it). The tempo keeps rising by the chosen amount
  per interval until it reaches the target, then holds there. Without it, the
  speed-up works as before.

## 2026-10-05 (fourth update) — straight and swung bars

- **Straight bars in a swung groove:** each bar has a small "swing" switch under its
  copy and paste buttons. Click it to make the bar "straight": it then plays
  straight while the other bars swing with the swing slider (amount and style,
  regular or Brazilian). A new bar copies the last bar's setting.
- The sheet music marks "Swing" (or "Brazilian swing") and "Straight" over the first
  bar and wherever the feel changes, when the groove is swung and has straight bars.
- Saved in links as `StraightBars=2,4` (the straight bars); links without it are
  unchanged, and shared links and embedded grooves play and mark it the same way.
- The help page explains it.

## 2026-10-05 (third update) — swung click in click-only bars

- Fixed: with the "Groove / click bars" option on, the click went straight in the
  click-only bars even when the groove was swung. It now keeps the groove's swing
  (amount, and regular or Brazilian), so the click sounds the same in both parts.

## 2026-10-05 (second update) — Brazilian swing

- **Brazilian swing:** click the word SWING in front of the swing slider to switch
  it to BRAZIL. The e of each beat is played a little late and the a a little early,
  so the four 16ths are spaced long-short-short-long (1 – e & – a), the samba /
  partido alto feel; the regular swing is long-short-long-short. The slider sets
  how strong it is (about 10% is a typical samba feel). In grooves written in 8th
  notes the same spacing covers each pair of beats. It only changes playback, and
  it is saved in links as `SwingStyle=brazilian` (older links are unchanged).
- New **Brazilian grooves** section in the Grooves menu, in 2/4 with Brazilian
  swing at 10%: Samba (hi-hat & bass drum), Samba (snare) and Samba (ride &
  cross-stick).
- Fixed: in shared links and embedded grooves, swing in time signatures other than
  4/4 (2/4, 3/4, ...) was spaced per 8th note instead of per beat. It now matches
  the editor. Grooves in 4/4 play exactly as before.
- The help page explains Brazilian swing.

## 2026-10-05 — Blues Shuffle, Train Beat in 8ths and a triplet notation fix

- New groove in the Grooves menu under triplet grooves: **Blues Shuffle**. The ride
  plays swung 8ths with the quarter notes accented, the snare ghosts every swung
  8th apart from the backbeat on 2 and 4, the kick plays all four quarter notes and
  the hi-hat foot closes on 2 and 4.
- The **Train Beat** in the Grooves menu is now written in 8th notes over 2 bars,
  so the backbeats fall on 2 and 4 instead of on the "&"s of a single 16th-note
  bar. The tempo is doubled to 190 so it plays exactly as before.
- Fixed: where a kick and the hi-hat foot land together with another note (for
  example on 2 and 4 of the Jazz Shuffle), the kick was written as a 32nd note (it
  showed up as 32nd-note triplets in the 1/8-triplet permutations). It now keeps
  its full length.

## 2026-10-04 (fifth update) — Infinity Scribe

- The app is now called **Infinity Scribe**: an INFINITY / SCRIBE wordmark
  (`images/InfinityScribe_Logo_word_stack.svg`) sits at the top left, where the
  Groove Scribe wordmark used to be. The page title is "Infinity Scribe | Infinity
  Drumming" and the link previews, footer, About page and README use the new name.
- The credits are unchanged: the footer and About page still say it is based on
  Groove Scribe by Lou Montulli and Mike Johnston, linked to the original project.
- Under the credits, the footer lists a few of the new features in Infinity Scribe,
  with the date of this update (4 October 2026).

## 2026-10-04 (fourth update) — Infinity Drumming

### Permutations

- The figures now depend on the note setting:
  - **1/16 notes:** Ostinato, Singles (1 e & a), **8th notes / Off-beat 16ths**
    (formerly "Downbeats/Upbeats", now straight after Singles and ticked by
    default), Doubles, Triples, Quads. The patterns themselves are unchanged.
  - **1/8 notes (new):** the same structure stretched over 2 beats: Singles on
    1 / & / 2 / &, Quarter notes / Off-beat 8ths, Doubles, Triples, Quads (all 8ths).
  - **1/8 triplets:** Ostinato, Singles (1 & a), Doubles, then cross-rhythms instead
    of Triples: every 2nd note (starting on 1 or &) and every 4th note (all four
    starting points: 1, &, a, 2).
  - **1/16 triplets:** the 1/8-triplet figures, each lasting an 8th note instead of
    a beat; the cross-rhythms count in 16th triplets. Plus **Singles / Doubles /
    Triples (per beat)**: figures lasting a whole beat on all 6 notes of the beat
    (the 8th-triplet notes 1, 3, 5 and the off-beats 2, 4, 6). They start unticked;
    tick a group, or single figures, to add them.
  - **1/32 notes:** the 1/16 figures, each lasting an 8th note (Singles,
    16ths / Off-beat 32nds, Doubles, Triples, Quads, with 4 starting points in the
    8th note), so the 32nd notes between the 16ths are covered; plus **Singles /
    Doubles / Triples (per beat)** on all 8 32nd notes of the beat, unticked by
    default.
- **Kick & Snare (kick lead)** and **Kick & Snare (snare lead)** in the
  Permutations menu, for every note setting: the same figures, with the hits
  alternating kick and snare starting on the lead drum (e.g. kick lead, singles on
  "1": kick on 1, snare on 2, kick on 3, snare on 4; doubles: kick then snare). The
  alternation runs through the whole bar, so triples go K S K, S K S. The hi-hat
  (and hi-hat foot notes) stay from the groove; the permutation replaces the kick
  and snare.
- **Play each ×** (1, 2, 3, 4, 6 or 8) in Permutation Options repeats every figure
  before the next one. The sheet music prints each figure once, with "play each ×N"
  next to the group name, and the play-along highlight follows the printed bar.
- Code: js/permutations.js builds the figure lists (getPermutationLayout); the
  menu, sheet music and playback all read from them. A check confirmed every
  existing 1/16 figure, "Simplify multiple kicks" bar and triplet single / double
  is identical to before.

### Auto-scroll

- While playing, the page scrolls to keep the playing bar of the sheet music in
  view (about a third of the way down the screen). It only follows while some of
  the sheet music is on screen, so it won't pull the page away from the note grid.
  On by default; **Auto-scroll** in metronome Options switches it off, and the
  browser remembers the choice.

### Tom ghost notes and accents

- Every tom line (Tom 1, Tom 2, Floor) now has **Tom Accent** and **Ghost Note** in
  its right-click menu, like the snare. Left click still adds a normal hit (and clears
  any tom note).
- Grid: an accent is a white `>` on the black circle; a ghost note is a bracketed dot.
  Notation: accents with `>`, ghost notes in brackets. Playback: same tom sound, ghost
  notes quieter (velocity 50) and accents louder (120).
- Links use the snare's letters in the tom lines: `g` ghost note, `O` accent (`o` /
  `x` are still a normal hit, so existing links open unchanged). Other copies of Groove
  Scribe don't know these letters and leave those notes out.

- Tom ghost notes play at velocity 25 (about 30% of a normal tom hit; MIDI.js volume
  is proportional to velocity). The snare keeps its own ghost-note recording.

### Ride accents

- The ride line's right-click menu has **Ride Accent**: the ride mark with a small `>`,
  a `>` over the note in the notation, and a louder ride (velocity 120).
- Links: `R` in the `R=` line. Accented rides always stay in `R=` (plain rides still go
  into `H=` where the hi-hat is silent), because older versions read `R` in `H=` as a
  plain ride; other copies of Groove Scribe leave accented rides out.

### Snare click

- Left-clicking (or ctrl-dragging over) the snare line now adds a normal snare hit
  instead of an accent. Accents are in the right-click menu and the label's
  "all Accented".

### "Groove / click bars" in links

- When the metronome option "Groove / click bars" is on, it is saved in the link as
  `&GrooveBars=4&ClickBars=4` (with your numbers), so a shared link opens with it
  already on. Links without it are unchanged; other copies of Groove Scribe ignore it.

## 2026-10-04 (third update) — Infinity Drumming

- The "full Groove Scribe" share link and the "open in Groove Scribe" link on
  embedded grooves now go to https://groove.infinitydrumming.com/ instead of
  mikeslessons.com.

## 2026-10-04 (second update) — Infinity Drumming

### Crash and ride lines

- A **CYMBALS** button (next to TOMS) shows two new lines above the hi-hat:
  - **Crash:** Crash 1 (left click), Crash 2 and Splash (right-click menu).
  - **Ride:** Ride (left click), Ride Bell, Cow Bell and Stacker (right-click
    menu); the label menu also has downbeats / upbeats.
  - Each has its own mute button. The metronome clicks stay on the hi-hat line. The lines open automatically for grooves that use them.
- Crashes and rides can now sound together with the hi-hat (e.g. a crash on
  beat 1 over a hi-hat pattern), and with each other.
- Links: wherever the hi-hat is silent, a ride or Crash 1 is still written in
  the `H=` line exactly as before (likewise a stacker), so typical ride and crash grooves still open
  fully in other copies of Groove Scribe. Only what can't go there (a cymbal on
  top of a hi-hat note, Crash 2, Splash, a crash together with a ride) goes in
  the new `C=` and `R=` lines, which other copies ignore.
  - `C=`: `c` Crash 1, `C` Crash 2, `s` Splash. `R=`: `r` Ride, `b` Ride Bell,
    `m` Cow Bell, `s` Stacker.
- Older links with crash / ride / bell / cow bell / stacker in the hi-hat line
  open with those notes on the new lines.
- Notation: Crash 2 is an x on the B above the staff, Splash an x on the high E;
  both are in the legend. Sounds: Crash 2 is General MIDI note 57 and uses the
  previously unused "22 Vintage Crash" recording; Splash is note 55, made from
  the Crash 1 recording played 1.6x faster (no splash recording exists yet).
  Both are stored as uncompressed WAV rather than MP3, because MP3 encoding adds
  about 25 ms of silence at the start and made them sound late.
  `scripts/make-cymbal-samples.mjs` rebuilds both and can take a real splash
  recording later.

### Hidden lines close up

- Hiding the toms (TOMS button) now removes their lines from the editor instead
  of leaving empty rows, the same as the CYMBALS lines. The grey separators are
  now drawn under each row, so they move with the rows.

### Metronome

- **Bar**: a new metronome setting (next to OFF / 4th / 8th / 16th) that clicks
  once per bar, on the 1. Saved in links as `MetronomeFreq=1`; older versions
  treat it as quarter notes.
- **Groove / click bars** (metronome Options): play the groove for a number of
  bars, then only the click for a number of bars, and repeat. The groove part
  always plays whole times through the groove; the click part uses the metronome
  setting (quarter notes if the metronome is off). A count-in doesn't count.
- The play-along highlight now also follows Crash 2 and Splash notes.

### Copy and paste a bar

- Every bar has copy and paste buttons under its remove button. Copy takes
  every line of the bar (including toms, cymbals, hi-hat foot and stickings);
  paste replaces another bar with it. The copy is kept in the browser, so it can
  be pasted into a different groove, and it is fitted to the other groove's note
  division (e.g. 16ths into 8ths). Undo works as usual.

## 2026-10-04 — Infinity Drumming

### Mid tom line

- With **Toms** on, the editor shows three tom lines: **Tom 1** (high), **Tom 2**
  (mid, new) and **Floor**. Tom 2 sits between Tom 1 and the snare, the same order
  as on the staff.
- Tom 2 uses Groove Scribe's existing, previously unused T2 voice: written on the
  staff line between the high tom and the snare (ABC `d`), played as General MIDI
  note 47 (low-mid tom), saved in links as `&T2=`.
- `&T2=` is only written when the groove uses the mid tom, so links for grooves
  without it are unchanged. Older versions of Groove Scribe can still open links
  that use it: they already read T2, they just have no line for it in the editor.
- Sounds, taken from the recordings already in `soundfont/NewDrumSamples`
  (OGG and MP3 soundfonts):
  - mid tom (note 47) uses the "Rack Tom" recording (~126 Hz), which was the
    high tom until now;
  - high tom (note 48) now uses the "10 Tom" recording (~154 Hz), so the three
    toms step down evenly to the floor tom (~87 Hz).
- The notation legend lists Tom 1, Tom 2 and Floor.
- Embedded GrooveDB grooves can include a `tom2Tab`.
- Credit: this follows the design of the mid tom in the
  [BenT-o fork](https://github.com/BenT-o/GrooveScribe) (by Ben, 2021: T2 voice,
  note 47, `&T2=`, high tom moved to the "10 Tom" sample). It was rewritten for the
  current code, includes the GrooveDB `tom1Tab` fix from the
  [leocaseiro fork](https://github.com/leocaseiro/GrooveScribe), and also updates
  the MP3 soundfont that Safari uses.

### Separate hi-hat foot line

- The left-foot hi-hat (hi-hat "splash"/chick) now has its own **HH foot** line
  under the kick. Clicking the kick line changes only the kick and clicking the
  HH foot line changes only the hi-hat foot, so both can be on at once.
- Each line has its own right-click menu and mute button. "HH foot #'s / &'s On"
  moved from the kick menu to the HH foot menu.
- Links are unchanged: the hi-hat foot is still stored in the kick line
  (`K=` `x` = hi-hat foot, `X` = kick + hi-hat foot), as in every earlier
  version. All existing links, including ones with the hi-hat foot on the kick
  line, open with the foot notes on the new line, and links made here still open
  in other copies of Groove Scribe. The printed notation is unchanged.

### Branding and credits

- Infinity Drumming logo (`images/InfinityDrumming_Logo.png`) in the top-left
  badge, replacing the Groove Scribe "g". The "Groove Scribe" wordmark next to it
  was removed; Groove Scribe stays credited in the page title, footer and About page.
- Page title "Groove Scribe | Infinity Drumming". The link-preview (Open Graph)
  tags now name Infinity Drumming and use the Infinity Drumming logo instead of
  MikesLessons.com. The script that pointed previews at an external groove-image
  service was removed (link-preview crawlers don't run it).
- A footer on every page, plus the About page, credits "Groove Scribe by Lou
  Montulli and Mike Johnston" (linked to the original project), states
  "Modified by Infinity Drumming" and links to this source code.
- README notes that this is a modified fork.

### Development

- `npm run serve` uses a small Node.js static server (`scripts/serve.mjs`) instead
  of Python, so it also works on Windows. Same address: http://localhost:8000.
- Unit tests added and updated for the mid tom and the hi-hat foot line.
