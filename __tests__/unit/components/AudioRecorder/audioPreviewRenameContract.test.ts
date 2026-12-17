/**
 * G-25-3 — AudioPreview rename: displayName seed, blur/cancel never onRename,
 * Check persists onPressIn + exits only onPress (no Edit3 fallthrough), Submit-only.
 */

import fs from 'fs';
import path from 'path';

const root = path.join(__dirname, '../../../..');
const previewSource = fs.readFileSync(
  path.join(root, 'components/AudioRecorder/AudioPreview.tsx'),
  'utf8',
);

describe('audioPreviewRenameContract (G-25-3)', () => {
  it('seeds editedName from displayName when entering edit', () => {
    expect(previewSource).toMatch(/setEditedName\(\s*displayName\s*\)/);
    expect(previewSource).toMatch(/setIsEditing\(\s*true\s*\)/);
  });

  it('never calls onRename from blur or cancel paths', () => {
    expect(previewSource).not.toMatch(/onBlur=\{handleSaveEdit\}/);
    expect(previewSource).not.toMatch(/onBlur=\{[^}]*onRename/);
    expect(previewSource).not.toMatch(/onBlur=\{handleBlurEdit\}/);

    const cancelMatch = previewSource.match(
      /const\s+handleCancelEdit\s*=\s*\([^)]*\)\s*=>\s*\{[\s\S]*?\n\s*\}/,
    );
    expect(cancelMatch).not.toBeNull();
    expect(cancelMatch![0]).not.toMatch(/onRename/);
  });

  it('persists on onPressIn and exits edit only on onPress / Submit (no mid-press unmount)', () => {
    expect(previewSource).toMatch(/onSubmitEditing=\{handleSaveSubmit\}/);
    expect(previewSource).toMatch(/onPressIn=\{handleSavePressIn\}/);
    expect(previewSource).toMatch(/onPress=\{handleSavePress\}/);
    // Persist before blur race; exit deferred so Check is not replaced by Edit3 under finger
    expect(previewSource).toMatch(
      /handleSavePressIn[\s\S]{0,120}persistRename/,
    );
    expect(previewSource).toMatch(
      /handleSavePress[\s\S]{0,200}exitEdit|setIsEditing\(\s*false\s*\)/,
    );
    expect(previewSource).toMatch(/ignoreEditUntilRef/);
    expect(previewSource).toMatch(/editedNameRef/);
    expect(previewSource).toMatch(/editedNameRef\.current\.trim\(\)/);
    expect(previewSource).toMatch(/onRename\s*\(/);
    // Gate: trimmed next from editedNameRef before onRename
    expect(previewSource).toMatch(
      /const\s+next\s*=\s*editedNameRef\.current\.trim\(\)[\s\S]{0,120}if\s*\(\s*next\s*\)[\s\S]{0,160}onRename/,
    );
    expect(previewSource).not.toMatch(/onBlur=\{handleSaveEdit\}/);
    expect(previewSource).not.toMatch(/onBlur=\{[^}]*onRename/);
  });

  it('keeps edit TextInput and actions outside the play Pressable', () => {
    const playPressable = previewSource.match(
      /<Pressable[^>]*onPress=\{handlePlayPause\}[^>]*>[\s\S]*?<\/Pressable>/,
    );
    expect(playPressable).not.toBeNull();
    expect(playPressable![0]).not.toMatch(/TextInput/);
    expect(playPressable![0]).not.toMatch(/handleSavePress|handleCancelEdit/);
    expect(previewSource).toMatch(/TextInput/);
    expect(previewSource).toMatch(/persistRename|handleSavePress/);
  });
});
