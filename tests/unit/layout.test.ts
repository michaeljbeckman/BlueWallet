import { shouldUseWideLayout, WIDE_LAYOUT_MIN_LENGTH } from '../../blue_modules/layout';

describe('responsive layout', () => {
  it('uses the short edge so a landscape phone keeps the phone layout', () => {
    expect(shouldUseWideLayout(852, 393)).toBe(false);
  });

  it('keeps iPad mini in the wide layout in both orientations', () => {
    expect(WIDE_LAYOUT_MIN_LENGTH).toBe(744);
    expect(shouldUseWideLayout(744, 1133)).toBe(true);
    expect(shouldUseWideLayout(1133, 744)).toBe(true);
  });

  it('switches at the short-edge boundary', () => {
    expect(shouldUseWideLayout(743, 1200)).toBe(false);
    expect(shouldUseWideLayout(744, 1200)).toBe(true);
  });

  it('uses the window size for a small desktop window too', () => {
    expect(shouldUseWideLayout(600, 500)).toBe(false);
  });
});
