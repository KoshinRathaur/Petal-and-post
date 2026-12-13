// Undo / redo for the studio.
//
// We keep three things: `past` (older versions), `present` (what you see) and
// `future` (versions you undid). Every real change pushes the old present into
// `past`. Undo moves one step back, redo one step forward.
//
// Dragging is special: we don't want 60 history steps for one drag, so while
// the pointer moves we make "transient" changes (no history), and when the drag
// ends we record a single "checkpoint" with the state from before the drag.

import { useCallback, useMemo, useReducer, useRef } from 'react';

const LIMIT = 100;
const resolve = (next, present) => (typeof next === 'function' ? next(present) : next);

function reducer(state, action) {
  switch (action.type) {
    case 'set': {
      const next = resolve(action.next, state.present);
      if (next === state.present) return state;
      return { past: [...state.past, state.present].slice(-LIMIT), present: next, future: [] };
    }
    case 'transient':
      return { ...state, present: resolve(action.next, state.present) };
    case 'checkpoint':
      if (action.snapshot === state.present) return state;
      return { past: [...state.past, action.snapshot].slice(-LIMIT), present: state.present, future: [] };
    case 'undo':
      if (!state.past.length) return state;
      return { past: state.past.slice(0, -1), present: state.past[state.past.length - 1], future: [state.present, ...state.future] };
    case 'redo':
      if (!state.future.length) return state;
      return { past: [...state.past, state.present], present: state.future[0], future: state.future.slice(1) };
    default:
      return state;
  }
}

export default function useHistory(createInitial) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({ past: [], present: createInitial(), future: [] }));
  const last = useRef({ key: null, time: 0 });

  const set = useCallback((next) => {
    last.current = { key: null, time: 0 };
    dispatch({ type: 'set', next });
  }, []);

  // For sliders and repeated key presses: changes with the same key that arrive
  // close together become one undo step.
  const setCoalesced = useCallback((key, next) => {
    const now = Date.now();
    const same = last.current.key === key && now - last.current.time < 800;
    last.current = { key, time: now };
    dispatch({ type: same ? 'transient' : 'set', next });
  }, []);

  const transient = useCallback((next) => dispatch({ type: 'transient', next }), []);
  const checkpoint = useCallback((snapshot) => dispatch({ type: 'checkpoint', snapshot }), []);
  const undo = useCallback(() => {
    last.current = { key: null, time: 0 };
    dispatch({ type: 'undo' });
  }, []);
  const redo = useCallback(() => {
    last.current = { key: null, time: 0 };
    dispatch({ type: 'redo' });
  }, []);

  return useMemo(
    () => ({
      present: state.present,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      set,
      setCoalesced,
      transient,
      checkpoint,
      undo,
      redo,
    }),
    [state, set, setCoalesced, transient, checkpoint, undo, redo],
  );
}
