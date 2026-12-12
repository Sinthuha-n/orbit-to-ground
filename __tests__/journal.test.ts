import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

import { loadUserFavourites } from '@/features/favourites/services/favourites-storage';
import favouritesReducer, {
  setActiveUser,
  toggleFavouriteItem,
  updateJournalEntry,
} from '@/features/favourites/store/favourites-slice';
import { hasJournalEntry } from '@/features/favourites/types/favourites';
import { saveGroundPhoto } from '@/features/journal/services/photo-storage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///app-docs/',
  makeDirectoryAsync: jest.fn().mockResolvedValue(undefined),
  copyAsync: jest.fn().mockResolvedValue(undefined),
  getInfoAsync: jest.fn().mockResolvedValue({ exists: true }),
  deleteAsync: jest.fn().mockResolvedValue(undefined),
}));

const baseItem = {
  nasaId: 'GSFC-1',
  title: 'Lena River Delta',
  thumbnailUrl: 'https://example.com/lena.jpg',
};

describe('Personal journal entries (notes & photos)', () => {
  it('supports note-only, photo-only, note+photo, editing, and independent removal', () => {
    let state = favouritesReducer(undefined, setActiveUser(1));
    state = favouritesReducer(state, toggleFavouriteItem({ userId: 1, item: baseItem }));

    // Add note only
    state = favouritesReducer(
      state,
      updateJournalEntry({
        userId: 1,
        nasaId: 'GSFC-1',
        journal: {
          note: 'Observed braided channels.',
          photoUri: null,
          updatedAt: '2026-12-01T10:00:00Z',
        },
      })
    );
    expect(hasJournalEntry(state.items[0])).toBe(true);
    expect(state.items[0].journal?.note).toBe('Observed braided channels.');
    expect(state.items[0].journal?.photoUri).toBeNull();

    // Add photo alongside note
    state = favouritesReducer(
      state,
      updateJournalEntry({
        userId: 1,
        nasaId: 'GSFC-1',
        journal: {
          note: 'Updated observation note.',
          photoUri: 'file:///app-docs/orbit_ground_photos/user_1/GSFC-1/ground_1.jpg',
          updatedAt: '2026-12-01T10:05:00Z',
        },
      })
    );
    expect(state.items[0].journal?.note).toBe('Updated observation note.');
    expect(state.items[0].journal?.photoUri).toContain('ground_1.jpg');

    // Remove photo without deleting note
    state = favouritesReducer(
      state,
      updateJournalEntry({
        userId: 1,
        nasaId: 'GSFC-1',
        journal: {
          note: 'Updated observation note.',
          photoUri: null,
          updatedAt: '2026-12-01T10:06:00Z',
        },
      })
    );
    expect(hasJournalEntry(state.items[0])).toBe(true);
    expect(state.items[0].journal?.note).toBe('Updated observation note.');
    expect(state.items[0].journal?.photoUri).toBeNull();

    // Add photo back, then remove note without deleting photo
    state = favouritesReducer(
      state,
      updateJournalEntry({
        userId: 1,
        nasaId: 'GSFC-1',
        journal: {
          note: '',
          photoUri: 'file:///app-docs/orbit_ground_photos/user_1/GSFC-1/ground_2.jpg',
          updatedAt: '2026-12-01T10:07:00Z',
        },
      })
    );
    expect(hasJournalEntry(state.items[0])).toBe(true);
    expect(state.items[0].journal?.note).toBe('');
    expect(state.items[0].journal?.photoUri).toContain('ground_2.jpg');
  });

  it('prevents stale asynchronous journal updates from modifying another account', () => {
    let state = favouritesReducer(undefined, setActiveUser(1));
    state = favouritesReducer(state, toggleFavouriteItem({ userId: 1, item: baseItem }));

    // Simulate account switch to user 2 before user 1 journal commit arrives
    state = favouritesReducer(state, setActiveUser(2));
    state = favouritesReducer(state, toggleFavouriteItem({ userId: 2, item: baseItem }));

    state = favouritesReducer(
      state,
      updateJournalEntry({
        userId: 1,
        nasaId: 'GSFC-1',
        journal: {
          note: 'Leaked note from user 1',
          photoUri: null,
          updatedAt: '2026-12-01T10:10:00Z',
        },
      })
    );

    expect(state.items[0].journal).toBeUndefined();
  });

  it('enforces 300-character limit when loading persisted journal notes', async () => {
    const longNote = 'x'.repeat(350);
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify([
        {
          ...baseItem,
          savedAt: '2026-12-01T10:00:00Z',
          journal: {
            note: longNote,
            photoUri: null,
            updatedAt: '2026-12-01T10:00:00Z',
          },
        },
      ])
    );

    const items = await loadUserFavourites(1);
    expect(items[0].journal?.note).toHaveLength(300);
  });

  it('copies ground photo to durable app storage and deletes superseded photo on replace', async () => {
    const oldUri = 'file:///app-docs/orbit_ground_photos/user_1/GSFC-1/ground_old.jpg';
    const newUri = await saveGroundPhoto(
      1,
      'GSFC-1',
      'file:///tmp/picker-image.jpg',
      oldUri
    );

    expect(FileSystem.makeDirectoryAsync).toHaveBeenCalled();
    expect(FileSystem.copyAsync).toHaveBeenCalledWith({
      from: 'file:///tmp/picker-image.jpg',
      to: newUri,
    });
    expect(newUri).toContain('file:///app-docs/orbit_ground_photos/user_1/GSFC-1/');
    expect(FileSystem.deleteAsync).toHaveBeenCalledWith(oldUri, { idempotent: true });
  });
});
