import {describe, expect, it} from 'vitest';
import {skyViewSatellites} from '@satpulse/gps/skyview';
import {skyViewLegendKeys} from './sky-view-panel';

function sv(id: string, azimuth = 175, elevation = 30) {
    return {id, lookAngles: {azimuth, elevation}};
}

describe('sky view', () => {
    it('lists only plotted constellations, once and in legend order', () => {
        const info = [sv('E04'), {id: 'R01', signals: [{cn0: 40}]}, sv('G02'), sv('E05')];
        expect(skyViewLegendKeys(info)).toEqual(['gps', 'galileo']);
        expect(skyViewLegendKeys([{id: 'G01'}])).toEqual([]);
        expect(skyViewLegendKeys([])).toEqual([]);
    });

    it.each([
        ['S29', 'J08'], ['S37', 'J07'], ['S39', 'J09'],
        ['S30', 'C04'], ['S43', 'C03'], ['S44', 'C02'],
        ['S30', 'C59'], ['S30', 'C62'], ['S43', 'C61'], ['S44', 'C60'],
    ])('plots %s on its host %s in either report order', (sbas, host) => {
        const a = sv(sbas, 359, 30);
        const b = sv(host, 0, 31);
        expect(skyViewSatellites([a, b])).toEqual([b]);
        expect(skyViewSatellites([b, a])).toEqual([b]);
        expect(skyViewLegendKeys([a, b])).toEqual(skyViewLegendKeys([b]));
    });

    it('keeps SBAS when the host is absent or lacks a direction', () => {
        const a = sv('S39');
        expect(skyViewSatellites([a])).toEqual([a]);
        expect(skyViewSatellites([{id: 'J09'}, a])).toEqual([a]);
        expect(skyViewLegendKeys([{id: 'J09'}, a])).toEqual(['gps']);
    });

    it('keeps conflicting directions and unrelated satellites, even at the same point', () => {
        const info = [sv('S39'), sv('J09', 177), sv('S44'), sv('C02', 175, 32),
            sv('S45'), sv('C03'), sv('S46'), sv('C04'), sv('G02')];
        expect(skyViewSatellites(info)).toEqual(info);
    });
});
