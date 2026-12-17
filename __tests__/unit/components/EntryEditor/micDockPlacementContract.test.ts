/**
 * Wave 0 RED — M1 / D-14..D-16 EntryEditor → MoodForm audioDock placement.
 * Keep micAudioSessionContract green — do not weaken latch / clipBinding rules.
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../../..');
const entryEditorSource = fs.readFileSync(
  path.join(root, 'components/EntryEditor/EntryEditor.tsx'),
  'utf8',
);

describe('micDockPlacementContract (M1 / D-14..D-16)', () => {
  it('passes AudioRecorder into MoodForm via audioDock= (D-14)', () => {
    expect(entryEditorSource).toMatch(/audioDock=/);
    // Recorder tree rides the MoodForm slot — not only a post-MoodForm sibling
    expect(entryEditorSource).toMatch(
      /<MoodForm[\s\S]*?audioDock=\{[\s\S]*?<AudioRecorder[\s\S]*?\/>/,
    );
  });

  it('keeps onMicPress as visibility toggle only — no record arm (D-16)', () => {
    expect(entryEditorSource).toMatch(
      /onMicPress=\{\(\)\s*=>\s*setAudioSessionVisible\(\(v\)\s*=>\s*!v\)\}/,
    );
    const micHandler =
      entryEditorSource.match(
        /onMicPress=\{\(\)\s*=>\s*setAudioSessionVisible\(\(v\)\s*=>\s*!v\)\}/,
      )?.[0] ?? '';
    expect(micHandler).toBeTruthy();
    expect(micHandler).not.toMatch(
      /startRecording|armRecording|beginRecording|recordAsync/,
    );
  });

  it('retains clipBinding + single host + audioSessionMounted latch (D-15)', () => {
    expect(entryEditorSource).toMatch(/clipBinding=/);
    expect(entryEditorSource).not.toMatch(/RecordingSessionHost/);
    expect(entryEditorSource).not.toMatch(/setRecordingClipHandler/);
    expect(entryEditorSource).toMatch(/audioSessionMounted/);
    expect(entryEditorSource).toMatch(
      /if\s*\(\s*audioSessionVisible\s*\)\s*\{\s*setAudioSessionMounted\(\s*true\s*\)/,
    );
  });
});
