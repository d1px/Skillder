/**
 * Stand in for `@splinetool/react-spline` in builds where the 3D scene is
 * switched off (see `VITE_ENABLE_SPLINE` in vite.config.ts).
 *
 * Aliasing the real package to this file keeps the ~4MB Spline runtime and its
 * physics engine out of the bundle entirely, rather than merely not fetching
 * them at runtime. Nothing renders it, because `SplineScene` bails out before
 * mounting when the flag is off; it exists only so the import resolves.
 */
const SplineDisabled = (): null => null;

export default SplineDisabled;
