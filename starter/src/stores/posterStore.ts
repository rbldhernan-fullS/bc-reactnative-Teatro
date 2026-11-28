// ===== SEMANA 04 · INICIO =====
import { create } from 'zustand';
// ===== SEMANA 04 · FIN =====

// ===== SEMANA 11 · INICIO =====
export const POSTER_DRAFT_ID = 'poster-draft';

function revokeUnusedBlobUri(uri: string | undefined, activePosters: Record<string, string>): void {
  if (!uri || !uri.startsWith('blob:')) {
    return;
  }

  if (Object.values(activePosters).includes(uri)) {
    return;
  }

  if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(uri);
  }
}

export interface PosterStore {
  posters: Record<string, string>;

  setPoster: (targetId: string, uri: string) => void;

  removePoster: (targetId: string) => void;

  movePoster: (fromId: string, toId: string) => void;

  clearDraft: () => void;
}

export const usePosterStore = create<PosterStore>()((set, get) => ({
  posters: {},

  setPoster: (targetId, uri) => {
    const previousUri = get().posters[targetId];
    const nextPosters = { ...get().posters, [targetId]: uri };
    set({ posters: nextPosters });

    if (previousUri !== uri) {
      revokeUnusedBlobUri(previousUri, nextPosters);
    }
  },

  removePoster: (targetId) => {
    const { posters } = get();

    if (!(targetId in posters)) {
      return;
    }

    const removedUri = posters[targetId];
    const nextPosters = { ...posters };
    delete nextPosters[targetId];
    set({ posters: nextPosters });
    revokeUnusedBlobUri(removedUri, nextPosters);
  },

  movePoster: (fromId, toId) => {
    const { posters } = get();
    const uri = posters[fromId];

    if (!uri || fromId === toId) {
      return;
    }

    const displacedUri = posters[toId];
    const nextPosters = { ...posters, [toId]: uri };
    delete nextPosters[fromId];
    set({ posters: nextPosters });

    if (displacedUri !== uri) {
      revokeUnusedBlobUri(displacedUri, nextPosters);
    }
  },

  clearDraft: () => {
    get().removePoster(POSTER_DRAFT_ID);
  },
}));

export function selectPoster(targetId: string): (state: PosterStore) => string | undefined {
  return (state) => state.posters[targetId];
}
// ===== SEMANA 11 · FIN =====
