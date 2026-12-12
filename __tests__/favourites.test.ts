import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  getFavouritesStorageKey,
  loadUserFavourites,
  saveUserFavourites,
} from '@/features/favourites/services/favourites-storage';
import favouritesReducer, {
  clearFavouritesView,
  removeFavouriteItem,
  setActiveUser,
  setFavourites,
  toggleFavouriteItem,
} from '@/features/favourites/store/favourites-slice';
import { ToggleFavouritePayload } from '@/features/favourites/types/favourites';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn().mockResolvedValue(undefined),
}));

const samplePayload: ToggleFavouritePayload = {
  nasaId: 'PIA00123',
  title: 'Amazon Delta',
  thumbnailUrl: 'https://images-assets.nasa.gov/image/PIA00123/PIA00123~thumb.jpg',
  center: 'JPL',
  dateCreated: '2020-01-01T00:00:00Z',
};

describe('Favourites Redux slice', () => {
  it('adds, toggles, and removes favourites for the active user', () => {
    let state = favouritesReducer(undefined, setActiveUser(10));
    state = favouritesReducer(
      state,
      toggleFavouriteItem({ userId: 10, item: samplePayload })
    );
    expect(state.items).toHaveLength(1);
    expect(state.items[0].nasaId).toBe('PIA00123');

    // Toggle existing favourite removes it
    state = favouritesReducer(
      state,
      toggleFavouriteItem({ userId: 10, item: samplePayload })
    );
    expect(state.items).toHaveLength(0);

    // Add again then remove explicitly
    state = favouritesReducer(
      state,
      toggleFavouriteItem({ userId: 10, item: samplePayload })
    );
    state = favouritesReducer(state, removeFavouriteItem({ userId: 10, nasaId: 'PIA00123' }));
    expect(state.items).toHaveLength(0);
  });

  it('rejects updates targeting another user and clears state on account switch', () => {
    let state = favouritesReducer(undefined, setActiveUser(10));
    state = favouritesReducer(
      state,
      toggleFavouriteItem({ userId: 99, item: samplePayload })
    );
    expect(state.items).toHaveLength(0);

    state = favouritesReducer(
      state,
      toggleFavouriteItem({ userId: 10, item: samplePayload })
    );
    expect(state.items).toHaveLength(1);

    // Switching to user 20 clears user 10 items
    state = favouritesReducer(state, setActiveUser(20));
    expect(state.items).toHaveLength(0);
    expect(state.activeUserId).toBe(20);

    // Stale restore from user 10 is ignored
    state = favouritesReducer(
      state,
      setFavourites({
        userId: 10,
        items: [{ ...samplePayload, savedAt: '2026-01-01T00:00:00Z' }],
      })
    );
    expect(state.items).toHaveLength(0);

    state = favouritesReducer(state, clearFavouritesView());
    expect(state.activeUserId).toBeNull();
  });
});

describe('User-scoped favourites storage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('scopes storage keys by userId and preserves backward compatibility with legacy records', async () => {
    expect(getFavouritesStorageKey(1)).toBe('orbit_favourites_user_1');
    expect(getFavouritesStorageKey(2)).toBe('orbit_favourites_user_2');

    const legacyJson = JSON.stringify([
      {
        nasaId: 'PIA00123',
        title: 'Legacy Observation',
        thumbnailUrl: 'https://example.com/thumb.jpg',
        savedAt: '2026-01-01T00:00:00Z',
      },
      {
        nasaId: 'PIA00123',
        title: 'Duplicate Observation',
        thumbnailUrl: null,
        savedAt: '2026-01-01T00:00:00Z',
      },
    ]);

    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(legacyJson);
    const loaded = await loadUserFavourites(1);

    expect(loaded).toHaveLength(1);
    expect(loaded[0].nasaId).toBe('PIA00123');
    expect(loaded[0].journal).toBeNull();

    await saveUserFavourites(1, loaded);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'orbit_favourites_user_1',
      expect.any(String)
    );
  });
});
