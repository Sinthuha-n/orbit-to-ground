import {
  isValidNasaId,
  mapNasaCollectionToObservations,
  mapNasaItemToDetail,
  NasaRawItem,
} from '@/features/observations/types/nasa';

describe('NASA ID validation', () => {
  it('accepts valid NASA IDs and rejects empty or malformed values', () => {
    expect(isValidNasaId('PIA12345')).toBe(true);
    expect(isValidNasaId('  ISS070-E-1234  ')).toBe(true);
    expect(isValidNasaId('')).toBe(false);
    expect(isValidNasaId('   ')).toBe(false);
    expect(isValidNasaId(null)).toBe(false);
    expect(isValidNasaId(12345)).toBe(false);
    expect(isValidNasaId('A'.repeat(151))).toBe(false);
  });
});

describe('NASA collection mapping', () => {
  it('returns an empty array for empty or null API responses', () => {
    expect(mapNasaCollectionToObservations(null)).toEqual([]);
    expect(mapNasaCollectionToObservations(undefined)).toEqual([]);
    expect(mapNasaCollectionToObservations({ collection: {} })).toEqual([]);
  });

  it('filters out items missing nasa_id and normalizes http image URLs to https', () => {
    const observations = mapNasaCollectionToObservations({
      collection: {
        items: [
          {
            data: [{ title: 'Missing ID Item' }],
          },
          {
            data: [
              {
                nasa_id: 'GSFC_20171208_Archive_e000234',
                title: '  Mississippi River Delta  ',
                description: 'Satellite view of sediment plumes.',
                center: 'GSFC',
                date_created: '2017-12-08T00:00:00Z',
              },
            ],
            links: [
              {
                href: 'http://images-assets.nasa.gov/image/GSFC_1/GSFC_1~thumb.jpg',
                rel: 'preview',
                render: 'image',
              },
            ],
          },
        ],
      },
    });

    expect(observations).toHaveLength(1);
    expect(observations[0]).toEqual({
      id: 'GSFC_20171208_Archive_e000234',
      title: 'Mississippi River Delta',
      description: 'Satellite view of sediment plumes.',
      thumbnailUrl: 'https://images-assets.nasa.gov/image/GSFC_1/GSFC_1~thumb.jpg',
      dateCreated: '2017-12-08T00:00:00Z',
      center: 'GSFC',
    });
  });
});

describe('NASA item detail mapping', () => {
  it('prefers medium HTTPS image from direct search links', () => {
    const rawItem: NasaRawItem = {
      data: [
        {
          nasa_id: 'PIA00123',
          title: 'Amazon River Basin',
          description: 'Orbital radar imagery.',
          center: 'JPL',
          keywords: ['Amazon', 'River', ' '],
          photographer: 'Landsat Team',
        },
      ],
      links: [
        { href: 'http://images-assets.nasa.gov/image/PIA00123/PIA00123~thumb.jpg' },
        { href: 'http://images-assets.nasa.gov/image/PIA00123/PIA00123~medium.jpg' },
      ],
    };

    const detail = mapNasaItemToDetail(rawItem);
    expect(detail).not.toBeNull();
    expect(detail?.imageUrl).toBe(
      'https://images-assets.nasa.gov/image/PIA00123/PIA00123~medium.jpg'
    );
    expect(detail?.thumbnailUrl).toBe(
      'https://images-assets.nasa.gov/image/PIA00123/PIA00123~thumb.jpg'
    );
    expect(detail?.keywords).toEqual(['Amazon', 'River']);
    expect(detail?.credit).toBe('Photo: Landsat Team • NASA JPL');
  });

  it('uses asset manifest fallback when direct links are absent and ignores non-images', () => {
    const rawItem: NasaRawItem = {
      data: [{ nasa_id: 'ISS068-E-100', title: 'Nile Delta at Night' }],
    };

    const detail = mapNasaItemToDetail(rawItem, [
      'http://images-assets.nasa.gov/image/ISS068-E-100/metadata.json',
      'http://images-assets.nasa.gov/image/ISS068-E-100/ISS068-E-100~large.jpg',
    ]);

    expect(detail?.imageUrl).toBe(
      'https://images-assets.nasa.gov/image/ISS068-E-100/ISS068-E-100~large.jpg'
    );
  });

  it('returns null for malformed details response missing nasa_id', () => {
    expect(mapNasaItemToDetail({ data: [{ title: 'Broken Item' }] })).toBeNull();
    expect(mapNasaItemToDetail({})).toBeNull();
  });
});
