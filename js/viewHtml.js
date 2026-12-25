// Modified by Infinity Drumming, 2026: dynamics for the whole kit, triplets keeping the phrase, a bar's eraser, copied notes in other tabs, sections (A, B) and bar numbers, the "Practise bars" box for a groove, the permutations called the Alphabet, play each up to ×16 and the rep counter switch, fat back kick permutations, a copy of a bar right after it, tom rim clicks, practise some bars of a permutation, mid tom, hi-hat foot, crash and ride lines, copy / paste buttons, row separators, tom ghost / accent marks, ride accent mark, permutation options from the figure layout, "Play each bar" (large), the alphabet's trade bars, swing / straight switch per bar, a time signature button per bar, classic note grouping in x/8 bars, the row of beats (notes beat by beat), no add-bar button at the most bars a link holds. See CHANGES.md.
// View HTML builders (Step 4 extraction from groove_writer.js).
//
// Pure string builders for two chunks of the editor UI: the clickable staff
// container (one measure of note cells) and the permutation-options menu. They
// hold no state — layout numbers and the note-grouping size come in via a small
// context object / arguments, so GrooveWriter (which owns that state) delegates
// its HTMLforStaffContainer / HTMLforPermutationOptions methods here.

import { groupAt } from './beatNotes.js';
import { constant_MAX_MEASURES } from './constants.js';
import { SECTION_LETTERS, MAX_SECTION_REPEATS, MAX_SECTION_NUMBER } from './sections.js';
import { MAX_PLAY_EACH } from './practiceSettings.js';

// Whether the note at `slot` (from 0) ends a group on the grid: every
// ctx.noteGrouping notes, or at ctx.groupEnds (the classic x/8 groups,
// Infinity Drumming, 2026).
function endsNoteGroup(ctx, slot) {
  // no gap after a short bar's last note (its unused slots follow, hidden)
  if (ctx.groupEnds)
    return (
      slot + 1 < ctx.groupEnds[ctx.groupEnds.length - 1] && ctx.groupEnds.indexOf(slot + 1) >= 0
    );
  return (slot + 1) % ctx.noteGrouping === 0;
}

// The row of beats over a bar's notes (Infinity Drumming, 2026): one label a beat
// (or a triplet over two beats), across its notes; tapping it chooses the beat's
// notes.  ctx.beatHeader: [{beat, start, span, step, label, title}] for the bar.
function beatHeaderHTML(baseindex, indexStartForNotes, ctx) {
  if (!ctx.beatHeader) return '';
  var html =
    '<div class="beats-row-container"><div class="line-labels"><div class="beats-label">Beats</div></div>' +
    '<div class="music-line-container"><div class="notes-container"><div class="beats-container">' +
    '<div class="opening_note_space"> </div> ';
  // spaced exactly as the note rows are (a space after each cell and group gap),
  // so each beat's band sits over its own notes
  for (var i = 0; i < ctx.notesPerMeasure; i++) {
    html += beatSlotHTML(baseindex, indexStartForNotes + i, i, groupAt(ctx.beatHeader, i)) + ' \n';
    if (endsNoteGroup(ctx, i) && i < ctx.notesPerMeasure - 1)
      html += '<div class="space_between_note_groups"> </div> ';
  }
  return html + '<div class="end_note_space"></div></div></div></div></div>\n';
}

// One slot of the row of beats, over note `id` (slot `i` of the bar): part of
// the band of `group`, the beat (or triplet over two beats) it is in, if any.
function beatSlotHTML(baseindex, id, i, group) {
  if (!group) return '<div id="beatSlot' + id + '" class="beatSlot beatSlotNone"></div>';
  var classes = 'beatSlot';
  var inside = '';
  if ((i - group.start) % group.step !== 0) classes += ' beatHiddenSlot';
  if (i == group.start) {
    classes += ' beatSlotFirst';
    inside = '<span class="beatLabel">' + group.label + '</span>';
  }
  if (i + group.step >= group.start + group.span) classes += ' beatSlotLast';
  return (
    '<div id="beatSlot' +
    id +
    '" class="' +
    classes +
    '" title="' +
    group.title +
    '" onClick="myGrooveWriter.beatHeaderClick(event, ' +
    baseindex +
    ', ' +
    group.beat +
    ')">' +
    inside +
    '</div>'
  );
}

export function buildStaffContainerHTML(baseindex, indexStartForNotes, ctx) {
  var newHTML =
    '\
						<div class="staff-container" id="staff-container' +
    baseindex +
    '">' +
    beatHeaderHTML(baseindex, indexStartForNotes, ctx) +
    '\
							<div class="stickings-row-container">\
								<div class="line-labels">\
									<div class="stickings-label" onClick="myGrooveWriter.noteLabelClick(event, \'stickings\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'stickings\', ' +
    baseindex +
    ')">STICKINGS</div>\
								</div>\
								<div class="music-line-container">\n\
									\
									<div class="notes-container">\n';

  newHTML +=
    '\
										<div class="stickings-container">\
											<div class="opening_note_space"> </div>';
  for (var i = indexStartForNotes; i < ctx.notesPerMeasure + indexStartForNotes; i++) {
    newHTML +=
      '\
														<div id="sticking' +
      i +
      '" class="sticking">\n\
															<div class="sticking_right note_part"  id="sticking_right' +
      i +
      '"  onClick="myGrooveWriter.noteLeftClick(event, \'sticking\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'sticking\', ' +
      i +
      ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'sticking\', ' +
      i +
      ')">R</div>\n\
															<div class="sticking_left note_part"   id="sticking_left' +
      i +
      '"   onClick="myGrooveWriter.noteLeftClick(event, \'sticking\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'sticking\', ' +
      i +
      ')">L</div>\n\
															<div class="sticking_both note_part"   id="sticking_both' +
      i +
      '"   onClick="myGrooveWriter.noteLeftClick(event, \'sticking\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'sticking\', ' +
      i +
      ')">R/L</div>\n\
															<div class="sticking_count note_part"   id="sticking_count' +
      i +
      '"   onClick="myGrooveWriter.noteLeftClick(event, \'sticking\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'sticking\', ' +
      i +
      ')">C</div>\n\
														</div>\n\
													';

    // add space between notes, exept on the last note
    if (
      endsNoteGroup(ctx, i - indexStartForNotes) &&
      i < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div>\n';
    }
  }
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  newHTML +=
    '\
									</div>\
								</div>\
							</div>\n';

  newHTML +=
    '\
							<span class="notes-row-container">\
								<div class="line-labels">\
									<div class="cymbals-label" id="crash-label" onClick="myGrooveWriter.noteLabelClick(event, \'crash\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'crash\', ' +
    baseindex +
    ')">Crash</div>\
									<div class="cymbals-label" id="ride-label" onClick="myGrooveWriter.noteLabelClick(event, \'ride\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'ride\', ' +
    baseindex +
    ')">Ride</div>\
									<div class="hh-label" onClick="myGrooveWriter.noteLabelClick(event, \'hh\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'hh\', ' +
    baseindex +
    ')">Hi-hat</div>\
									<div class="tom-label" id="tom1-label" onClick="myGrooveWriter.noteLabelClick(event, \'tom1\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'tom1\', ' +
    baseindex +
    ')">Tom 1</div>\
									<div class="tom-label" id="tom2-label" onClick="myGrooveWriter.noteLabelClick(event, \'tom2\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'tom2\', ' +
    baseindex +
    ')">Tom 2</div>\
									<div class="snare-label" onClick="myGrooveWriter.noteLabelClick(event, \'snare\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'snare\', ' +
    baseindex +
    ')">Snare</div>\
									<div class="tom-label" id="tom4-label" onClick="myGrooveWriter.noteLabelClick(event, \'tom4\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'tom4\', ' +
    baseindex +
    ')">Floor</div>\
									<div class="kick-label" onClick="myGrooveWriter.noteLabelClick(event, \'kick\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'kick\', ' +
    baseindex +
    ')">Kick</div>\
									<div class="hhfoot-label" onClick="myGrooveWriter.noteLabelClick(event, \'hhfoot\', ' +
    baseindex +
    ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteLabelClick(event, \'hhfoot\', ' +
    baseindex +
    ')">HH foot</div>\
								</div>\
								<div class="music-line-container">\
									\
									<div class="notes-container">\n';

  // backgrounds for highlighting.  Evenly spaced cols of space
  newHTML +=
    '\
										<div class="background-highlight-container">\
											<div class="opening_note_space"> </div>';
  for (i = indexStartForNotes; i < ctx.notesPerMeasure + indexStartForNotes; i++) {
    newHTML +=
      '						<div id="bg-highlight' +
      i +
      '" class="bg-highlight" >\
												</div>\n';

    if (
      endsNoteGroup(ctx, i - indexStartForNotes) &&
      i < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div> \n';
    }
  }
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  // Crash line (crash 1 / crash 2 / splash) and ride line (ride / bell / cow bell / stacker).
  // Shown with the CYMBALS button.  The first note part of each is the grey
  // "click here" mark when the note is off.
  var cymbalRows = [
    {
      name: 'crash',
      parts:
        '<div class="crash_c1 note_part" id="crash_c1' +
        '#"><i class="fa fa-asterisk"></i></div>' +
        '<div class="crash_c2 note_part" id="crash_c2' +
        '#"><i class="fa fa-asterisk"></i><sup>2</sup></div>' +
        '<div class="crash_splash note_part" id="crash_splash' +
        '#"><i class="fa fa-asterisk"></i><sub>s</sub></div>',
    },
    {
      name: 'ride',
      parts:
        '<div class="ride_ride note_part" id="ride_ride' +
        '#"><i class="fa fa-dot-circle-o"></i></div>' +
        '<div class="ride_bell note_part" id="ride_bell' +
        '#"><i class="fa fa-bell-o"></i></div>' +
        '<div class="ride_cowbell note_part" id="ride_cowbell' +
        '#"><i class="fa fa-plus-square-o"></i></div>' +
        '<div class="ride_stacker note_part" id="ride_stacker' +
        '#"><i class="fa fa-bars"></i></div>' +
        '<div class="ride_accent note_part" id="ride_accent' +
        '#"><i class="fa fa-angle-right"></i></div>',
    },
  ];
  cymbalRows.forEach(function (row) {
    newHTML +=
      '<div class="cymbals-container" id="' +
      row.name +
      '-container"><div class="opening_note_space"> </div>';
    for (var c = indexStartForNotes; c < ctx.notesPerMeasure + indexStartForNotes; c++) {
      newHTML +=
        '<div id="' +
        row.name +
        c +
        '" class="cymbal" onClick="myGrooveWriter.noteLeftClick(event, \'' +
        row.name +
        "', " +
        c +
        ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'' +
        row.name +
        "', " +
        c +
        ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'' +
        row.name +
        "', " +
        c +
        ')">' +
        row.parts.replace(/#"/g, c + '"') +
        '</div>\n';

      if (
        endsNoteGroup(ctx, c - indexStartForNotes) &&
        c < ctx.notesPerMeasure + indexStartForNotes - 1
      ) {
        newHTML += '<div class="space_between_note_groups"> </div> \n';
      }
    }
    newHTML +=
      '<span class="unmuteCymbalButton" id="unmute' +
      row.name +
      'Button' +
      baseindex +
      '" onClick=\'myGrooveWriter.muteInstrument("' +
      row.name +
      '", ' +
      baseindex +
      ', false)\'><span class="fa-stack unmuteStack"><i class="fa fa-ban fa-stack-2x" style="color:red"></i><i class="fa fa-volume-down fa-stack-1x"></i></span></span>';
    newHTML += '<div class="end_note_space"></div>\n</div>\n';
  });

  // Hi-hats
  newHTML +=
    '\
										<div class="hi-hat-container">\
											<div class="opening_note_space"> </div>';
  for (i = indexStartForNotes; i < ctx.notesPerMeasure + indexStartForNotes; i++) {
    newHTML +=
      '\
														<div id="hi-hat' +
      i +
      '" class="hi-hat" onClick="myGrooveWriter.noteLeftClick(event, \'hh\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'hh\', ' +
      i +
      ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'hh\', ' +
      i +
      ')">\
															<div class="hh_crash note_part"  id="hh_crash' +
      i +
      '"><i class="fa fa-asterisk"></i></div>\
															<div class="hh_ride note_part"   id="hh_ride' +
      i +
      '"><i class="fa fa-dot-circle-o"></i></div>\
															<div class="hh_ride_bell note_part"   id="hh_ride_bell' +
      i +
      '"><i class="fa fa-bell-o"></i></div>\
															<div class="hh_cow_bell note_part"    id="hh_cow_bell' +
      i +
      '"><i class="fa fa-plus-square-o"></i></div>\
															<div class="hh_stacker note_part"   id="hh_stacker' +
      i +
      '"><i class="fa fa-bars"></i></div>\
															<div class="hh_metronome_normal note_part"   id="hh_metronome_normal' +
      i +
      '"><i class="fa fa-neuter"></i></div>\
															<div class="hh_metronome_accent note_part"   id="hh_metronome_accent' +
      i +
      '"><i class="fa fa-map-pin"></i></div>\
															<div class="hh_cross note_part"  id="hh_cross' +
      i +
      '"><i class="fa fa-times"></i></div>\
															<div class="hh_open note_part"   id="hh_open' +
      i +
      '"><i class="fa fa-circle-o"></i></div>\
															<div class="hh_close note_part"  id="hh_close' +
      i +
      '"><i class="fa fa-plus"></i></div>\
															<div class="hh_accent note_part" id="hh_accent' +
      i +
      '"><i class="fa fa-angle-right"></i></div>\
														</div>\n\
													';

    if (
      endsNoteGroup(ctx, i - indexStartForNotes) &&
      i < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div> \n';
    }
  }
  newHTML +=
    '<div class="unmuteHHButton" id="unmutehhButton' +
    baseindex +
    '" onClick=\'myGrooveWriter.muteInstrument("hh", ' +
    baseindex +
    ', false)\'><span class="fa-stack unmuteHHStack"><i class="fa fa-ban fa-stack-2x" style="color:red"></i><i class="fa fa-volume-down fa-stack-1x"></i></div>';
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  // Toms 1
  newHTML +=
    '\
										<div class="toms-container" id="tom1-container">\
											<div class="opening_note_space"> </div>';
  for (i = indexStartForNotes; i < ctx.notesPerMeasure + indexStartForNotes; i++) {
    newHTML +=
      '\
						<div id="tom1-' +
      i +
      '" class="tom" onClick="myGrooveWriter.noteLeftClick(event, \'tom1\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'tom1\', ' +
      i +
      ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'tom1\', ' +
      i +
      ')">\
							<div class="tom_circle note_part"  id="tom_circle1-' +
      i +
      '"></div>\
							<div class="tom_ghost note_part"  id="tom_ghost1-' +
      i +
      '">(<i class="fa fa-circle dot_in_snare_ghost_note"></i>)</div>\
							<div class="tom_accent note_part"  id="tom_accent1-' +
      i +
      '"><i class="fa fa-chevron-right"></i></div>\
							<div class="tom_rim note_part"  id="tom_rim1-' +
      i +
      '"><i class="fa fa-times"></i></div>\
						</div>\n\
						';

    if (
      endsNoteGroup(ctx, i - indexStartForNotes) &&
      i < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div> \n';
    }
  }
  newHTML +=
    '<span class="unmuteTom1Button" id="unmutetom1Button' +
    baseindex +
    '" onClick=\'myGrooveWriter.muteInstrument("tom1", ' +
    baseindex +
    ', false)\'><span class="fa-stack unmuteStack"><i class="fa fa-ban fa-stack-2x" style="color:red"></i><i class="fa fa-volume-down fa-stack-1x"></i></span>';
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  // Toms 2 (mid tom)
  newHTML +=
    '\
										<div class="toms-container" id="tom2-container">\
											<div class="opening_note_space"> </div>';
  for (i = indexStartForNotes; i < ctx.notesPerMeasure + indexStartForNotes; i++) {
    newHTML +=
      '\
						<div id="tom2-' +
      i +
      '" class="tom" onClick="myGrooveWriter.noteLeftClick(event, \'tom2\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'tom2\', ' +
      i +
      ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'tom2\', ' +
      i +
      ')">\
							<div class="tom_circle note_part"  id="tom_circle2-' +
      i +
      '"></div>\
							<div class="tom_ghost note_part"  id="tom_ghost2-' +
      i +
      '">(<i class="fa fa-circle dot_in_snare_ghost_note"></i>)</div>\
							<div class="tom_accent note_part"  id="tom_accent2-' +
      i +
      '"><i class="fa fa-chevron-right"></i></div>\
							<div class="tom_rim note_part"  id="tom_rim2-' +
      i +
      '"><i class="fa fa-times"></i></div>\
						</div>\n\
						';

    if (
      endsNoteGroup(ctx, i - indexStartForNotes) &&
      i < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div> \n';
    }
  }
  newHTML +=
    '<span class="unmuteTom2Button" id="unmutetom2Button' +
    baseindex +
    '" onClick=\'myGrooveWriter.muteInstrument("tom2", ' +
    baseindex +
    ', false)\'><span class="fa-stack unmuteStack"><i class="fa fa-ban fa-stack-2x" style="color:red"></i><i class="fa fa-volume-down fa-stack-1x"></i></span>';
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  // Snare stuff
  newHTML +=
    '\
										<div class="snare-container">\
											<div class="opening_note_space"> </div> ';
  for (i = indexStartForNotes; i < ctx.notesPerMeasure + indexStartForNotes; i++) {
    newHTML +=
      '' +
      '<div id="snare' +
      i +
      '" class="snare" onClick="myGrooveWriter.noteLeftClick(event, \'snare\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'snare\', ' +
      i +
      ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'snare\', ' +
      i +
      ')">' +
      '<div class="snare_ghost note_part"  id="snare_ghost' +
      i +
      '">(<i class="fa fa-circle dot_in_snare_ghost_note"></i>)</div>' +
      '<div class="snare_circle note_part" id="snare_circle' +
      i +
      '"></div>' +
      '<div class="snare_xstick note_part" id="snare_xstick' +
      i +
      '"><i class="fa fa-times"></i></div>' +
      '<div class="snare_buzz note_part" id="snare_buzz' +
      i +
      '"><i class="fa fa-bars"></i></div>' +
      '<div class="snare_flam note_part" id="snare_flam' +
      i +
      '"><i class="fa ">' +
      '<svg xmlns="http://www.w3.org/2000/svg" version="1.1" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" width="30" height="30">' +
      '	<style type="text/css">' +
      '		.flam_fill {fill: currentColor}' +
      '		.flam_stroke {stroke: currentColor; fill: none; stroke-width: .7}' +
      '	</style>' +
      '	<defs>' +
      '		<path id="flam_ghd" class="flam_fill" d="m1.7-1c-1-1.7-4.5 0.2-3.4 2 1 1.7 4.5-0.2 3.4-2"></path>' +
      '		<ellipse id="flam_hd" rx="4.1" ry="2.9" transform="rotate(-20)" class="flam_fill"></ellipse>' +
      '	</defs>' +
      '	<g id="note" transform="translate(-44 -35)">' +
      '		<path class="flam_stroke" d="m52.1 53.34v-14M52.1 39.34c0.6 3.4 5.6 3.8 3 10 1.2-4.4-1.4-7-3-7"></path>' +
      '		<use x="50.50" y="53.34" xlink:href="#flam_ghd"></use>' +
      '		<path class="flam_stroke" d="m49.5 49.34l9-5"></path>' +
      '		<path class="flam_stroke" d="m50.5 58.34c2.9 3 11.6 3 14.5 0M69.5 53.34v-21"></path><use x="66.00" y="53.34" xlink:href="#flam_hd"></use>' +
      '	</g>' +
      '</svg>' +
      '</i></div>' +
      '<div class="snare_drag note_part" id="snare_drag' +
      i +
      '"><i class="fa ">' +
      '<svg xmlns="http://www.w3.org/2000/svg" version="1.1" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" width="30" height="30">' +
      '	<style type="text/css">' +
      '		.drag_fill {fill: currentColor}' +
      '		.drag_stroke {stroke: currentColor; fill: none; stroke-width: .7}' +
      '	</style>' +
      '	<defs>' +
      '		<path id="drag_ghd" class="drag_fill" d="m1.7-1c-1-1.7-4.5 0.2-3.4 2 1 1.7 4.5-0.2 3.4-2"></path>' +
      '		<ellipse id="drag_hd" rx="4.1" ry="2.9" transform="rotate(-20)" class="drag_fill"></ellipse>' +
      '	</defs>' +
      '	<g id="note" transform="translate(-44 -35)">' +
      '       <path class="fill" d="m51.81 38.34 l8.58 0.00v1.60l-8.58 0.00"></path>' +
      '	    <path class="fill" d="m52.10 41.34 l8.00 0.00v1.60l-8.00 0.00"></path>' +
      '		<path class="drag_stroke" d="m52.1 53.34v-15.00"></path>' +
      '		<use x="50.50" y="53.34" xlink:href="#drag_ghd"></use>' +
      '		<path class="drag_stroke" d="m49.50 49.34l8.00 -15.00"></path>' +
      '		<path class="drag_stroke" d="m60.10 53.34v-15.00"></path>' +
      '		<use x="58.50" y="53.34" xlink:href="#drag_ghd"></use>' +
      '		<path class="drag_stroke" d="m50.5 58.34c2.9 3 11.6 3 14.5 0M69.5 53.34v-21"></path><use x="66.00" y="53.34" xlink:href="#drag_hd"></use>' +
      '	</g>' +
      '</svg>' +
      '</i></div>' +
      '<div class="snare_accent note_part" id="snare_accent' +
      i +
      '">' +
      '  <i class="fa fa-chevron-right"></i>' +
      '</div>' +
      '</div> \n';

    if (
      endsNoteGroup(ctx, i - indexStartForNotes) &&
      i < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div> ';
    }
  }
  newHTML +=
    '<span class="unmuteSnareButton" id="unmutesnareButton' +
    baseindex +
    '" onClick=\'myGrooveWriter.muteInstrument("snare", ' +
    baseindex +
    ', false)\'><span class="fa-stack unmuteStack"><i class="fa fa-ban fa-stack-2x" style="color:red"></i><i class="fa fa-volume-down fa-stack-1x"></i></span>';
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  // Toms 4
  newHTML +=
    '\
										<div class="toms-container" id="tom4-container">\
											<div class="opening_note_space"> </div>';
  for (i = indexStartForNotes; i < ctx.notesPerMeasure + indexStartForNotes; i++) {
    newHTML +=
      '\
						<div id="tom4-' +
      i +
      '" class="tom" onClick="myGrooveWriter.noteLeftClick(event, \'tom4\', ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'tom4\', ' +
      i +
      ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'tom4\', ' +
      i +
      ')">\
							<div class="tom_circle note_part"  id="tom_circle4-' +
      i +
      '"></div>\
							<div class="tom_ghost note_part"  id="tom_ghost4-' +
      i +
      '">(<i class="fa fa-circle dot_in_snare_ghost_note"></i>)</div>\
							<div class="tom_accent note_part"  id="tom_accent4-' +
      i +
      '"><i class="fa fa-chevron-right"></i></div>\
							<div class="tom_rim note_part"  id="tom_rim4-' +
      i +
      '"><i class="fa fa-times"></i></div>\
						</div>\n\
						';

    if (
      endsNoteGroup(ctx, i - indexStartForNotes) &&
      i < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div> \n';
    }
  }
  newHTML +=
    '<span class="unmuteTom4Button" id="unmutetom4Button' +
    baseindex +
    '" onClick=\'myGrooveWriter.muteInstrument("tom4", ' +
    baseindex +
    ', false)\'><span class="fa-stack unmuteStack"><i class="fa fa-ban fa-stack-2x" style="color:red"></i><i class="fa fa-volume-down fa-stack-1x"></i></span>';
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  // Kick stuff
  newHTML +=
    '\
										<div class="kick-container">\
											<div class="opening_note_space"> </div> ';
  for (var j = indexStartForNotes; j < ctx.notesPerMeasure + indexStartForNotes; j++) {
    newHTML +=
      '\
														<div id="kick' +
      j +
      '" class="kick" onClick="myGrooveWriter.noteLeftClick(event, \'kick\', ' +
      j +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'kick\', ' +
      j +
      ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'kick\', ' +
      j +
      ')">\
														<div class="kick_circle note_part" id="kick_circle' +
      j +
      '"></div>\
														</div> \n\
													';

    if (
      endsNoteGroup(ctx, j - indexStartForNotes) &&
      j < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div> ';
    }
  }
  newHTML +=
    '<span class="unmuteKickButton" id="unmutekickButton' +
    baseindex +
    '" onClick=\'myGrooveWriter.muteInstrument("kick", ' +
    baseindex +
    ', false)\'><span class="fa-stack unmuteStack"><i class="fa fa-ban fa-stack-2x" style="color:red"></i><i class="fa fa-volume-down fa-stack-1x"></i></span>';
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  // Hi-hat foot (left foot).  It has its own row, but its state still lives in the
  // kick voice ("kick_splash"), so URLs keep the classic K=x / K=X encoding.
  newHTML +=
    '\
										<div class="hhfoot-container">\
											<div class="opening_note_space"> </div> ';
  for (j = indexStartForNotes; j < ctx.notesPerMeasure + indexStartForNotes; j++) {
    newHTML +=
      '\
														<div id="hhfoot' +
      j +
      '" class="hhfoot" onClick="myGrooveWriter.noteLeftClick(event, \'hhfoot\', ' +
      j +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.noteRightClick(event, \'hhfoot\', ' +
      j +
      ')" onmouseenter="myGrooveWriter.noteOnMouseEnter(event, \'hhfoot\', ' +
      j +
      ')">\
														<div class="kick_splash note_part" id="kick_splash' +
      j +
      '"><i class="fa fa-times"></i></div>\
														</div> \n\
													';

    if (
      endsNoteGroup(ctx, j - indexStartForNotes) &&
      j < ctx.notesPerMeasure + indexStartForNotes - 1
    ) {
      newHTML += '<div class="space_between_note_groups"> </div> ';
    }
  }
  newHTML +=
    '<span class="unmuteHHFootButton" id="unmutehhfootButton' +
    baseindex +
    '" onClick=\'myGrooveWriter.muteInstrument("hhfoot", ' +
    baseindex +
    ', false)\'><span class="fa-stack unmuteStack"><i class="fa fa-ban fa-stack-2x" style="color:red"></i><i class="fa fa-volume-down fa-stack-1x"></i></span>';
  newHTML += '<div class="end_note_space"></div>\n</div>\n';

  newHTML +=
    '\
								</div>\
							</div>\
						</span>\n';

  newHTML += dynamicsRowHTML(baseindex, indexStartForNotes, ctx);

  newHTML += '<span class="measureTools">';
  // playback from this bar (Infinity Drumming, 2026)
  newHTML +=
    '<span title="Play from this bar" id="playFromBarButton' +
    baseindex +
    '" onClick="myGrooveWriter.playFromBar(' +
    baseindex +
    ')" class="playFromBarButton"><i class="fa fa-play"></i></span>';
  if (ctx.numberOfMeasures > 1)
    newHTML +=
      '<span title="Remove Measure" id="closeMeasureButton' +
      baseindex +
      '" onClick="myGrooveWriter.closeMeasureButtonClick(' +
      baseindex +
      ')" class="closeMeasureButton"><i class="fa fa-times-circle"></i></span>';
  else newHTML += '<span class="closeMeasureButton"><i class="fa">&nbsp;&nbsp;&nbsp;</i></span>';
  newHTML +=
    // its notes all off, to write it again (Infinity Drumming, 2026)
    '<span title="Clear this bar\'s notes" id="clearMeasureButton' +
    baseindex +
    '" onClick="myGrooveWriter.clearMeasureButtonClick(' +
    baseindex +
    ')" class="clearMeasureButton"><i class="fa fa-eraser"></i></span>' +
    '<span title="Copy this bar" id="copyMeasureButton' +
    baseindex +
    '" onClick="myGrooveWriter.copyMeasureButtonClick(' +
    baseindex +
    ')" class="copyMeasureButton"><i class="fa fa-copy"></i></span>' +
    '<span title="Paste the copied bar here" id="pasteMeasureButton' +
    baseindex +
    '" onClick="myGrooveWriter.pasteMeasureButtonClick(' +
    baseindex +
    ')" class="pasteMeasureButton"><i class="fa fa-paste"></i></span>' +
    straightBarButtonHTML(baseindex, ctx.straightBar) +
    barTimeSigButtonHTML(baseindex, ctx.barTimeSig);
  newHTML += '</span>';
  // the bar's section, next to its number (in view on a phone too)
  if (ctx.section) newHTML += barSectionHTML(baseindex, ctx.section);

  // a copy of this bar right after it (Infinity Drumming, 2026), while there's room
  if (ctx.numberOfMeasures < constant_MAX_MEASURES)
    newHTML +=
      '<span title="Add a copy of this bar right after it" id="duplicateMeasureButton' +
      baseindex +
      '" onClick="myGrooveWriter.duplicateMeasureButtonClick(' +
      baseindex +
      ')" class="duplicateMeasureButton"><i class="fa fa-plus"></i> Add a copy</span>';

  if (baseindex == ctx.numberOfMeasures && ctx.numberOfMeasures >= constant_MAX_MEASURES)
    // a groove's link holds this many bars at most, so no more can be added
    newHTML +=
      '<span class="maxBarsNote">' +
      constant_MAX_MEASURES +
      ' bars is the most a groove can have</span>';
  else if (baseindex == ctx.numberOfMeasures)
    // add new measure button
    newHTML +=
      '<span id="addMeasureButton" title="Add measure" onClick="myGrooveWriter.addMeasureButtonClick(event)"><i class="fa fa-plus"></i></span>';

  newHTML += '</div>';

  return newHTML;
} // end function buildStaffContainerHTML

/**
 * A bar's row of dynamics (Infinity Drumming, 2026), under its notes: one place a
 * note slot, each showing its marks (myGrooveWriter fills them in) and opening
 * the dynamics menu when tapped. Shown with the DYNAMICS button.
 *
 * @param {number} baseindex  The bar, starting at 1.
 * @param {number} indexStartForNotes  The bar's first note slot.
 * @param {{notesPerMeasure: number}} ctx
 * @returns {string}
 */
function dynamicsRowHTML(baseindex, indexStartForNotes, ctx) {
  var html =
    '<div class="dynamics-row-container"><div class="line-labels">' +
    '<div class="dynamics-label" title="Dynamics: tap a place under a note">DYNAMICS</div>' +
    '</div><div class="music-line-container"><div class="notes-container">' +
    '<div class="dynamics-container" id="dynamics-container' +
    baseindex +
    '"><div class="opening_note_space"> </div>\n'; // (spaces between the places, as the other rows have)
  for (var i = indexStartForNotes; i < ctx.notesPerMeasure + indexStartForNotes; i++) {
    html +=
      '<div id="dynamics' +
      i +
      '" class="dynamic" onClick="myGrooveWriter.dynamicsClick(event, ' +
      i +
      ')" oncontextmenu="event.preventDefault(); myGrooveWriter.dynamicsClick(event, ' +
      i +
      ')"></div>\n';
    if (
      endsNoteGroup(ctx, i - indexStartForNotes) &&
      i < ctx.notesPerMeasure + indexStartForNotes - 1
    )
      html += '<div class="space_between_note_groups"> </div>\n';
  }
  return html + '<div class="end_note_space"></div></div></div></div></div>\n';
}

/**
 * The button under a bar's swing / straight switch that shows, and changes, the
 * bar's own time signature (Infinity Drumming, 2026).
 *
 * @param {number} baseindex  The bar, starting at 1.
 * @param {string} [timeSig]  e.g. "4/4"; no button without it.
 * @returns {string}
 */
function barTimeSigButtonHTML(baseindex, timeSig) {
  if (!timeSig) return '';
  return (
    '<span title="This bar is in ' +
    timeSig +
    '. Click to give it its own time signature" id="barTimeSigButton' +
    baseindex +
    '" onClick="myGrooveWriter.barTimeSigButtonClick(' +
    baseindex +
    ')" class="barTimeSigButton">' +
    timeSig +
    '</span>'
  );
}

/**
 * A bar's section (Infinity Drumming, 2026): its letter, chosen from a list, and a
 * number for versions of a section (A1, A2...); on a section's first bar how many
 * times the section plays (see sections.js); on its other bars, when it repeats,
 * which time through it the bar plays (an ending).
 *
 * @param {number} baseindex  The bar, starting at 1.
 * @param {{letter: string, repeats: number, first: boolean, ending?: number}} section
 * @returns {string}
 */
export function barSectionHTML(baseindex, section) {
  var letter = section.letter.charAt(0);
  var html =
    '<span class="barSection" id="barSection' +
    baseindex +
    '"><select class="barSectionSelect' +
    (letter ? '' : ' none') +
    '" title="The section this bar is in: bars in a row with the same letter (and number) are one section"' +
    ' aria-label="Section of bar ' +
    baseindex +
    '" onchange="myGrooveWriter.barSectionLetterChange(' +
    baseindex +
    ', this.value)"><option value="">Section</option>';
  SECTION_LETTERS.forEach(function (each) {
    html +=
      '<option value="' +
      each +
      '"' +
      (each == letter ? ' selected' : '') +
      '>' +
      each +
      '</option>';
  });
  html += '</select>';
  if (letter) html += sectionNumberHTML(baseindex, letter, section.letter.slice(1));
  if (section.letter && section.first) {
    html +=
      '<select class="sectionRepeatsSelect" title="How many times section ' +
      section.letter +
      ' plays before what comes next" aria-label="Times section ' +
      section.letter +
      ' plays" onchange="myGrooveWriter.sectionRepeatsChange(' +
      baseindex +
      ', this.value)">';
    for (var times = 1; times <= MAX_SECTION_REPEATS; times++)
      html +=
        '<option value="' +
        times +
        '"' +
        (times == section.repeats ? ' selected' : '') +
        '>\u00d7' +
        times +
        '</option>';
    html += '</select>';
  }
  if (section.letter && !section.first && section.repeats > 1)
    html += endingSelectHTML(baseindex, section);
  return html + '</span>';
}

// a section's number: none, or 1, 2... (A1, A2: versions of a section)
function sectionNumberHTML(baseindex, letter, number) {
  var html =
    '<select class="sectionNumberSelect' +
    (number ? '' : ' none') +
    '" title="A number for versions of a section: ' +
    letter +
    '1, ' +
    letter +
    '2..." aria-label="Number of bar ' +
    baseindex +
    '\'s section" onchange="myGrooveWriter.barSectionNumberChange(' +
    baseindex +
    ', this.value)"><option value="">' +
    letter +
    ' \u2013</option>';
  for (var n = 1; n <= MAX_SECTION_NUMBER; n++)
    html +=
      '<option value="' +
      n +
      '"' +
      (String(n) == number ? ' selected' : '') +
      '>' +
      letter +
      n +
      '</option>';
  return html + '</select>';
}

var ORDINALS = ['1st', '2nd', '3rd'];

// "every time", or which time through its section a bar plays: a 1st / 2nd time
// ending (a section's last bars; see sections.js)
function endingSelectHTML(baseindex, section) {
  var html =
    '<select class="sectionEndingSelect' +
    (section.ending ? '' : ' none') +
    '" title="Which time through section ' +
    section.letter +
    ' this bar plays: its last bars as 1st / 2nd time endings" aria-label="Ending of bar ' +
    baseindex +
    '" onchange="myGrooveWriter.barEndingChange(' +
    baseindex +
    ', this.value)"><option value="">every time</option>';
  for (var time = 1; time <= section.repeats; time++)
    html +=
      '<option value="' +
      time +
      '"' +
      (time == section.ending ? ' selected' : '') +
      '>' +
      (ORDINALS[time - 1] || time + 'th') +
      ' time</option>';
  return html + '</select>';
}

/**
 * The switch under a bar's copy / paste buttons: "swing" plays the bar with the
 * swing slider's setting, "straight" plays it straight (Infinity Drumming, 2026).
 *
 * @param {number} baseindex  The bar, starting at 1.
 * @param {boolean} straight
 * @returns {string}
 */
export function straightBarButtonHTML(baseindex, straight) {
  return (
    '<span title="' +
    (straight
      ? 'This bar plays straight. Click to swing it'
      : 'This bar plays with the swing setting. Click to play it straight') +
    '" id="straightBarButton' +
    baseindex +
    '" onClick="myGrooveWriter.straightBarButtonClick(' +
    baseindex +
    ')" class="straightBarButton' +
    (straight ? ' straight' : '') +
    '">' +
    (straight ? 'straight' : 'swing') +
    '</span>'
  );
}

// "Play each bar": how many times each figure plays before the next one (up to 16),
// and the rep counter's switch: which bar and rep is playing (Infinity Drumming,
// 2026; not one of the figures' ticks, so the link's PermSet leaves it out)
// `ids`: the groove page's own ids and handler (Infinity Drumming, 2026), the
// alphabet's when absent
var ALPHABET_IDS = { prefix: 'Permutation', each: 'permutationRepeatChange', trade: 'tradeChange' };

function playEachHTML(repeats, repCounter, ids, block) {
  ids = ids || ALPHABET_IDS;
  var html =
    '<span id="' +
    ids.prefix +
    'RepeatOption">' +
    (block && block.most > 1
      ? blockHTML(block, ids)
      : '<label for="' + ids.prefix + 'Repeat">Play each bar</label> ');
  html +=
    '<select id="' + ids.prefix + 'Repeat" onchange="myGrooveWriter.' + ids.each + '(event)">';
  for (var times = 1; times <= MAX_PLAY_EACH; times++)
    html +=
      '<option value="' +
      times +
      '"' +
      (times == repeats ? ' selected' : '') +
      '>\u00d7' +
      times +
      '</option>';
  html += '</select></span>\n';
  return (
    html +
    '<label id="' +
    ids.prefix +
    'RepCounterOption"><input type="checkbox" id="' +
    ids.prefix +
    'RepCounter"' +
    (repCounter ? ' checked' : '') +
    ' onchange="myGrooveWriter.repCounterChange(event)"> Rep counter</label>\n'
  );
}

// "Trade" (Infinity Drumming, 2026): grooves or fills traded with the figures, the
// grid's bars after the ostinato's, played so many times before (or after) each
// bar of the run (not one of the figures' ticks: the link's Trade= has it)
// (`most`: the most trade bars, 4 for the alphabet; `ids` as for playEachHTML)
function tradeHTML(trade, most, ids, inBlocks) {
  ids = ids || ALPHABET_IDS;
  var each = inBlocks ? ' each block' : ' each bar'; // (a groove's bars some at a time)
  var handler = ' onchange="myGrooveWriter.' + ids.trade + '()">';
  var counts = [];
  for (var count = 0; count <= (most === undefined ? 4 : most); count++) counts.push(count);
  var options = function (values, chosen, label) {
    return values
      .map(function (value) {
        return (
          '<option value="' +
          value +
          '"' +
          (value == chosen ? ' selected' : '') +
          '>' +
          label(value) +
          '</option>'
        );
      })
      .join('');
  };
  var html =
    '<span id="' +
    ids.prefix +
    'TradeOption"><label for="' +
    ids.prefix +
    'TradeBars">Trade</label> ' +
    '<select id="' +
    ids.prefix +
    'TradeBars"' +
    handler +
    options(counts, trade.bars, function (bars) {
      if (!bars) return 'off';
      return bars + (bars > 1 ? ' bars' : ' bar');
    }) +
    '</select>';
  if (trade.bars)
    html +=
      ' <select id="' +
      ids.prefix +
      'TradeTimes" aria-label="Times through the trade bars"' +
      handler +
      options([1, 2, 3, 4, 5, 6, 7, 8], trade.times, function (times) {
        return '\u00d7' + times;
      }) +
      '</select> <select id="' +
      ids.prefix +
      'TradeWhere" aria-label="Before or after' +
      each +
      '"' +
      handler +
      options(['before', 'after'], trade.after ? 'after' : 'before', function (where) {
        return where + each;
      }) +
      '</select>';
  return html + '</span>\n';
}

// "Play [4 bars at a time]": the groove's bars a block at a time (Infinity Drumming,
// 2026), `block` {bars, most}
function blockHTML(block, ids) {
  var html =
    '<label for="' +
    ids.prefix +
    'Block">Play</label> <select id="' +
    ids.prefix +
    'Block" onchange="myGrooveWriter.grooveBlockChange(event)">';
  for (var bars = 1; bars <= block.most; bars++)
    html +=
      '<option value="' +
      bars +
      '"' +
      (bars == block.bars ? ' selected' : '') +
      '>' +
      (bars == 1 ? 'each bar' : bars + ' bars at a time') +
      '</option>';
  return html + '</select> ';
}

/**
 * The groove page's "Play each bar", rep counter switch and "Trade" (Infinity
 * Drumming, 2026): the alphabet's, for a groove's own bars (its last bars traded).
 * @param {number} repeats  "Play each bar" ×
 * @param {boolean} repCounter  the device's rep counter switch
 * @param {{bars: number, times: number, after: boolean}} trade
 * @param {number} most  the most trade bars (a bar must be left to trade with)
 * @param {{bars: number, most: number}} [block]  the bars played at a time, and the
 *   most there can be ("Play 4 bars at a time")
 */
export function buildGrooveOptionsHTML(repeats, repCounter, trade, most, block) {
  var ids = { prefix: 'Groove', each: 'grooveRepeatChange', trade: 'grooveTradeChange' };
  var inBlocks = !!block && block.bars > 1;
  return playEachHTML(repeats, repCounter, ids, block) + tradeHTML(trade, most, ids, inBlocks);
}

var escapeHTML = function (text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
};

// "32nd chapters" (Infinity Drumming, 2026): every rhythm of a beat of 32nds, a
// chapter at a time, built on the 16th alphabet (permutations.js). A chapter's
// rhythms can be ticked off one by one, or a part at a time (a group or figure of
// the alphabet). Not the figures' ticks: the link has its own PermChapter / PermPick.
// `chosen`: 0 (off: the groups play), a chapter's number or 'all'; `picks`: the
// chapter's rhythms to play (numbers from 1), null for all of them. `picker`: the
// 1/8 triplet one's label and its groups' chapter (the last, value 0: no "off",
// no "all"), absent for the 32nd chapters
function chapterHTML(chapters, chosen, picks, picker) {
  var option = function (value, label) {
    return (
      '<option value="' +
      value +
      '"' +
      (String(chosen) == value ? ' selected' : '') +
      '>' +
      escapeHTML(label) +
      '</option>'
    );
  };
  var html =
    '<div id="PermutationChapterOption"><span class="chapterPicker">' +
    '<label for="PermutationChapter">' +
    (picker ? picker.label : '32nd chapters') +
    '</label> ' +
    '<select id="PermutationChapter" onchange="myGrooveWriter.permutationChapterChange(event)">' +
    (picker ? '' : option('0', 'off'));
  chapters.forEach(function (chapter, c) {
    html += option(String(c + 1), chapter.name.replace(/^Chapter /, ''));
  });
  html += picker
    ? option('0', picker.groups.replace(/^Chapter /, ''))
    : option('all', 'All ' + chapters.length + ' chapters');
  html += '</select></span>';
  var chapter = chosen && chosen != 'all' ? chapters[Number(chosen) - 1] : null;
  if (chapter)
    chapter.parts.forEach(function (part) {
      var numbers = [];
      chapter.figures.forEach(function (figure, i) {
        if (figure.part == part.part) numbers.push(i + 1);
      });
      var picked = function (n) {
        return !picks || picks.indexOf(n) >= 0;
      };
      var id = 'PermutationChapterPart' + (part.part || 'All');
      html +=
        '<div class="chapterPart"><span class="PermutationOption"><input type="checkbox" ' +
        'class="myCheckbox" data-chapter="part" data-part="' +
        part.part +
        '" id="' +
        id +
        '" onClick="myGrooveWriter.chapterPartClick(event)"' +
        (numbers.every(picked) ? ' checked' : '') +
        '><label for="' +
        id +
        '">' +
        escapeHTML(part.name) +
        '</label></span><span class="chapterRhythms">';
      numbers.forEach(function (n) {
        html +=
          '<span class="chapterRhythm"><input type="checkbox" class="myCheckbox" ' +
          'data-chapter="pick" data-part="' +
          part.part +
          '" id="PermutationChapterPick' +
          n +
          '" onClick="myGrooveWriter.chapterPickClick(event)"' +
          (picked(n) ? ' checked' : '') +
          '><label for="PermutationChapterPick' +
          n +
          '">' +
          escapeHTML(chapter.subLabels[n - 1]) +
          '</label></span>';
      });
      html += '</span></div>';
    });
  return html + '</div>\n';
}

// the chapter picker (1/32 notes and 1/8 triplets; '' for other note settings)
// and whether a chapter plays (the groups are off then)
function chapterOptions(layout, chapter) {
  var on = !!(layout.chapters && chapter && chapter.chosen);
  if (!layout.chapters) return { on: false, html: '' };
  return {
    on: on,
    html: chapterHTML(
      layout.chapters,
      on ? chapter.chosen : 0,
      on ? chapter.picks : null,
      layout.chapterPicker
    ),
  };
}

// `layout` is permutations.getPermutationLayout(...) for the current note
// setting; `repeats` is the current "Play each ×" value.
// fatBack: kick permutations leave out the kicks on the snare's backbeat
// repCounter: the rep counter shows while it plays (a switch of this device's)
// chapter: the chapter on, {chosen, picks} (see chapterHTML), for 1/32 notes and 1/8 triplets
export function buildPermutationOptionsHTML(
  permutationType,
  layout,
  repeats,
  fatBack,
  repCounter,
  trade,
  chapter
) {
  if (permutationType == 'none') return '';

  var chapters = chapterOptions(layout, chapter);
  var optionTypeArray = layout.groups.map(function (group) {
    return {
      id: group.id,
      subid: group.id + '_sub',
      name: group.name,
      SubOptions: group.subLabels,
      defaultOn: group.defaultOn,
      groupClass: chapters.on ? 'PermutationOptionGroup chapterOn' : 'PermutationOptionGroup',
    };
  });

  switch (permutationType) {
    case 'snare_16ths':
      optionTypeArray.splice(0, 0, {
        id: 'PermuationOptionsAccentGrid',
        subid: '',
        name: 'Use Accent Grid',
        SubOptions: [],
        defaultOn: false,
      });
      break;
    case 'kick_16ths':
      if (layout.simplifyAllowed)
        optionTypeArray.splice(0, 0, {
          id: 'PermuationOptionsSkipSomeFirstNotes',
          subid: '',
          name: 'Simplify multiple kicks',
          SubOptions: [],
          defaultOn: false,
        });
      // (Infinity Drumming, 2026) its own link setting, not one of the ticks in PermSet
      optionTypeArray.splice(0, 0, {
        id: 'PermuationOptionsFatBack',
        subid: '',
        name: 'Fat back (no kicks on the backbeat)',
        SubOptions: [],
        defaultOn: !!fatBack,
        onClick: 'permutationFatBackClick',
      });
      break;
    case 'kick_snare_kick_lead':
    case 'kick_snare_snare_lead':
      break; // no extra options
    default:
      console.log('Bad case in buildPermutationOptionsHTML()');
      break;
  }

  // (Infinity Drumming, 2026: its students know the permutations as the Alphabet)
  var newHTML = '<span id="PermutationOptionsHeader">Alphabet Options</span>\n';

  newHTML += playEachHTML(repeats, repCounter);
  newHTML += tradeHTML(trade || { bars: 0, times: 1, after: false });
  // (the bars of the run to practise: the play bar's "Practise bars" box)
  newHTML += chapters.html;

  newHTML += '<span class="PermutationOptionWrapper">';

  for (var optionType in optionTypeArray) {
    newHTML +=
      '' +
      '<div class="' +
      (optionTypeArray[optionType].groupClass || 'PermutationOptionGroup') +
      '" id="' +
      optionTypeArray[optionType].id +
      'Group">\n' +
      '<div class="PermutationOption">\n' +
      '<input ' +
      (optionTypeArray[optionType].defaultOn ? 'checked' : '') +
      ' type="checkbox" class="myCheckbox" id="' +
      optionTypeArray[optionType].id +
      '" onClick="myGrooveWriter.' +
      (optionTypeArray[optionType].onClick || 'permutationOptionClick') +
      '(event)">' +
      '<label for="' +
      optionTypeArray[optionType].id +
      '">' +
      optionTypeArray[optionType].name +
      '</label>\n' +
      '</div>' +
      '<span class="permutationSubOptionContainer" id="' +
      optionTypeArray[optionType].subid +
      '">\n';

    var count = 0;
    for (var optionName in optionTypeArray[optionType].SubOptions) {
      count++;
      newHTML +=
        '' +
        '<span class="PermutationSubOption">\n' +
        '	<input ' +
        (optionTypeArray[optionType].defaultOn ? 'checked' : '') +
        ' type="checkbox" class="myCheckbox" id="' +
        optionTypeArray[optionType].subid +
        count +
        '" onClick="myGrooveWriter.permutationSubOptionClick(event)">' +
        '	<label for="' +
        optionTypeArray[optionType].subid +
        count +
        '">' +
        optionTypeArray[optionType].SubOptions[optionName] +
        '</label>' +
        '</span>';
    }

    newHTML += '' + '	</span>\n' + '</div>\n';
  }

  newHTML += '</span>\n';
  return newHTML;
}

/**
 * The play bar's "Practise bars" box for a groove (Infinity Drumming, 2026): just
 * those bars play. The keyboard is the usual one, as a number pad has no dash.
 */
export function practiseBarsHTML() {
  return (
    '<label for="practiseBars"><span class="longLabel">Practise </span>bars</label>' +
    '<input type="text" id="practiseBars" placeholder="all" autocomplete="off"' +
    ' enterkeyhint="done" title="Just these bars play, round and round: e.g. 1-2, 3-6 or 2, 5;' +
    ' in the alphabet also in an order, as many times as you like: 1 2 1 3, 1x4 2x2"' +
    ' oninput="myGrooveWriter.practiseBarsInput(event)"' +
    ' onchange="myGrooveWriter.practiseBarsChange(event)"' +
    ' onkeydown="myGrooveWriter.practiseBarsKey(event)">'
  );
}
