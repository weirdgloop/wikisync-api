import type { RunescapeGetDataReturn } from '../service';
import HideyHoleState from '../enum/HideyHoleState';
import HIDEY_HOLE_VARBITS_BY_ID from '../data/hideyHoleVarbits.json';

class HideyHoleTransformer {
  /**
   * Returns current states keyed by descriptive location IDs.
   * Missing or unrecognised values stay unknown, rather than becoming unbuilt.
   */
  public static getHideyHoleStates(data: RunescapeGetDataReturn): Record<string, HideyHoleState | null> | null {
    const results: Record<string, HideyHoleState | null> = {};
    let hasData = false;

    Object.entries(HIDEY_HOLE_VARBITS_BY_ID).forEach(([id, varbit]) => {
      const state = data.varbs[varbit];
      if (state === HideyHoleState.UNBUILT || state === HideyHoleState.BUILT || state === HideyHoleState.FILLED) {
        results[id] = state;
        hasData = true;
      } else {
        results[id] = null;
      }
    });

    return hasData ? results : null;
  }
}

const HIDEY_HOLE_VARBITS = Object.values(HIDEY_HOLE_VARBITS_BY_ID);

export { HideyHoleTransformer, HIDEY_HOLE_VARBITS };
