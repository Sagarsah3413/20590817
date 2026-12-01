import { createContext, useContext, useMemo, useReducer } from "react";

export const WorldContext = createContext(null);

export const initialState = {
  started: false,
  activeModal: null, // null | {type: 'photo'|'message', ...payload}
  currentZone: null,
  celebrationStarted: false,
  celebrationModalOpen: false,
  musicAvailable: false,
  musicPlaying: false,
};

export function reducer(state, action) {
  switch (action.type) {
    case "START":
      return { ...state, started: true };
    case "OPEN_MODAL":
      return { ...state, activeModal: action.modal };
    case "CLOSE_MODAL":
      return { ...state, activeModal: null };
    case "ENTER_ZONE":
      return { ...state, currentZone: action.zone };
    case "START_CELEBRATION":
      return { ...state, celebrationStarted: true };
    case "OPEN_CELEBRATION_MODAL":
      return { ...state, celebrationModalOpen: true };
    case "CLOSE_CELEBRATION_MODAL":
      return { ...state, celebrationModalOpen: false };
    case "SET_MUSIC_AVAILABLE":
      return { ...state, musicAvailable: action.value };
    case "TOGGLE_MUSIC":
      return { ...state, musicPlaying: !state.musicPlaying };
    default:
      return state;
  }
}

export function WorldProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <WorldContext.Provider value={value}>{children}</WorldContext.Provider>;
}

export function useWorld() {
  return useContext(WorldContext);
}
