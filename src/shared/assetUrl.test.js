import { describe, it, expect } from 'vitest';
import { resolveAssetUrl } from './assetUrl.js';

describe('resolveAssetUrl', () => {
  it('keeps root-relative paths at root base', () => {
    expect(resolveAssetUrl('/photos/photo1.jpeg', '/')).toBe('/photos/photo1.jpeg');
    expect(resolveAssetUrl('/audio/music.mp3', '/')).toBe('/audio/music.mp3');
  });

  it('prefixes subpath bases like GitHub Pages', () => {
    expect(resolveAssetUrl('/photos/photo1.jpeg', '/20590817/')).toBe('/20590817/photos/photo1.jpeg');
    expect(resolveAssetUrl('photos/photo1.jpeg', '/20590817')).toBe('/20590817/photos/photo1.jpeg');
  });

  it('does not double-prefix or alter absolute URLs', () => {
    expect(resolveAssetUrl('/20590817/photos/photo1.jpeg', '/20590817/')).toBe('/20590817/photos/photo1.jpeg');
    expect(resolveAssetUrl('https://example.com/a.jpg', '/20590817/')).toBe('https://example.com/a.jpg');
  });
});
