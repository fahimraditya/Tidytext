/**
 * Tidytext — Google Docs Add-on (server-side, Apps Script V8).
 *
 * Files in this Apps Script project:
 *   Code.gs     (this file)  — menu, selection reading, edit application
 *   core.gs     (dist/core.gs from the @tidytext/gdocs-addon build)
 *   Sidebar.html             — sidebar UI, calls the functions below
 */

/** Adds "Extensions -> Tidytext -> Open Sidebar" to Google Docs. */
function onOpen() {
  DocumentApp.getUi()
    .createMenu('Tidytext')
    .addItem('Open Sidebar', 'openSidebar')
    .addToUi();
}

/** Shows Sidebar.html in the right-hand panel. */
function openSidebar() {
  var output = HtmlService.createHtmlOutputFromFile('Sidebar')
    .setTitle('Tidytext')
    .setWidth(300);
  DocumentApp.getUi().showSidebar(output);
}

/**
 * Reads the currently selected text, runs the chosen preset over it, and
 * returns a plain object the sidebar can render:
 *   { original, output, appliedEdits, suggestions }
 * or { error } when nothing is selected.
 */
function analyzeSelection(presetId) {
  var info = getSelectionInfo_();
  if (!info) return { error: 'Please select some text in your document first.' };

  var rules = (TidytextCore.presets && TidytextCore.presets[presetId]) || TidytextCore.presets.default;
  var result = TidytextCore.runTidytext(info.text, rules);

  return {
    original: info.text,
    output: result.output,
    appliedEdits: result.applied,
    suggestions: result.suggestions,
  };
}

/**
 * Applies the preset's safe edits to the live selection, last edit first so
 * earlier offsets stay valid. Each edit touches only its own text range, so
 * bold/italic/link formatting outside (and inside) the range is preserved.
 * Returns { applied, output } with the resulting selection text.
 */
function applyEdits(presetId) {
  var info = getSelectionInfo_();
  if (!info) return { error: 'Please select some text in your document first.' };

  var rules = (TidytextCore.presets && TidytextCore.presets[presetId]) || TidytextCore.presets.default;
  var result = TidytextCore.runTidytext(info.text, rules);
  var edits = result.applied.slice().sort(function (a, b) { return b.start - a.start; });

  for (var i = 0; i < edits.length; i++) {
    applyEditToSegments_(info.segments, edits[i]);
  }

  return { applied: edits.length, output: result.output };
}

/**
 * Returns { text, segments } for the current selection, or null when there
 * is no selection. Segments are the underlying Text elements the selection
 * spans, each with where its piece sits inside the joined text, so edits can
 * be mapped back onto the document without flattening the formatting.
 * Pieces from different paragraphs are joined with "\n" in `text`.
 */
function getSelectionInfo_() {
  var selection = DocumentApp.getActiveDocument().getSelection();
  if (!selection) return null;

  var rangeElements = selection.getRangeElements();
  var segments = [];
  var text = '';

  for (var r = 0; r < rangeElements.length; r++) {
    var element = rangeElements[r].getElement();
    var pieces = [];
    collectPieces_(element, rangeElements[r].getStartOffset(), rangeElements[r].getEndOffsetInclusive(), element.getParent(), pieces);

    for (var p = 0; p < pieces.length; p++) {
      var piece = pieces[p];
      if (segments.length > 0 && piece.group !== segments[segments.length - 1].group) {
        text += '\n';
        segments[segments.length - 1].gapAfter = true;
      }
      piece.segStart = text.length;
      text += piece.text;
      piece.segEnd = text.length;
      segments.push(piece);
    }
  }

  if (!text) return null;
  return { text: text, segments: segments };
}

/**
 * Splits one range element (Text, or a container such as a Paragraph) into
 * leaf Text pieces overlapping [start, endInclusive], expressed in the
 * element's own text offsets. `group` identifies the enclosing paragraph.
 */
function collectPieces_(element, start, endInclusive, group, pieces) {
  if (!element || element.getText() === null || element.getText() === undefined) return;

  if (element.getType() === DocumentApp.ElementType.TEXT) {
    var fullText = element.getText();
    var pieceText = fullText.substring(start, endInclusive + 1);
    if (pieceText) {
      pieces.push({
        textElement: element.asText(),
        elemStart: start,
        group: group,
        text: pieceText,
      });
    }
    return;
  }

  if (typeof element.getNumChildren !== 'function') return;
  var offset = 0;
  for (var i = 0; i < element.getNumChildren(); i++) {
    var child = element.getChild(i);
    var childLength = child.getText().length;
    var childStart = offset;
    var childEnd = offset + childLength - 1;
    if (childLength > 0 && childEnd >= start && childStart <= endInclusive) {
      collectPieces_(child, Math.max(start, childStart) - childStart, Math.min(endInclusive, childEnd) - childStart, group, pieces);
    }
    offset += childLength;
  }
}

/**
 * Applies one edit ([start, end) in joined-selection coordinates) to the
 * segments it overlaps. The replacement text is inserted into the first
 * overlapped segment; later segments only lose their overlapped portion.
 */
function applyEditToSegments_(segments, edit) {
  var target = null;
  var targetLocalStart = 0;

  // Reverse order within the edit too: later segments are edited first.
  for (var i = segments.length - 1; i >= 0; i--) {
    var seg = segments[i];
    var overlapStart = Math.max(edit.start, seg.segStart);
    var overlapEnd = Math.min(edit.end, seg.segEnd);
    var isInsertion = edit.start === edit.end && edit.start >= seg.segStart && edit.start <= seg.segEnd;

    if (overlapEnd <= overlapStart && !isInsertion) continue;

    if (overlapEnd > overlapStart) {
      var localStart = seg.elemStart + (overlapStart - seg.segStart);
      var localEndExclusive = seg.elemStart + (overlapEnd - seg.segStart);
      seg.textElement.deleteFromIndex(localStart, localEndExclusive - 1);
    }

    // Reverse iteration ends on the earliest overlapped segment: the
    // replacement text belongs there, at the edit's start offset.
    target = seg;
    targetLocalStart = seg.elemStart + (Math.max(edit.start, seg.segStart) - seg.segStart);
  }

  if (target && edit.replacement) {
    target.textElement.insertText(targetLocalStart, edit.replacement);
  }
}
