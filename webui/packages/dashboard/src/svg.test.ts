import { isValidElement, toChildArray } from 'preact';
import { SkyView, simplifySignals } from './svg';

test('SkyView hides an overlapping SBAS label without removing its signal data', () => {
    const lookAngles = { azimuth: 270, elevation: 35 };
    const satellites = simplifySignals([
        { id: 'S44', lookAngles, signals: [{ cn0: 32 }] },
        { id: 'C02', lookAngles, signals: [{ cn0: 47 }] },
        { id: 'S45', lookAngles },
        { id: 'E01' },
    ]);
    const labels = toChildArray(SkyView(satellites).props.children)
        .filter(isValidElement)
        .filter(el => el.type === 'text' && el.key != null)
        .map(el => el.key);
    expect(labels).toEqual(['C02', 'S45']);
    expect(satellites.map(sv => sv.id)).toEqual(['S44', 'C02', 'S45', 'E01']);
    expect(satellites[0].signals).toEqual([{ cn0: 32 }]);
});
