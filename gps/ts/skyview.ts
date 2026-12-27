import type {LookAngles, SVInfo} from './gpsprot';

// SBAS SVID -> navigation SVIDs of the same spacecraft, including the
// BeiDou assignments before the April 2026 renumbering. See the SBAS,
// QZSS and BeiDou tables at https://igs.org/mgex/constellations/ and the
// https://www.gps.gov/sites/default/files/2026-10/L1CA-PRN-code-assignments-2026-Jul.pdf
const sbasHosts = new Map<string, string[]>([
    ['S29', ['J08']],               // QZS-6
    ['S30', ['C04', 'C62', 'C59']], // BDS-3 GEO-1
    ['S37', ['J07']],               // QZS-3
    ['S39', ['J09']],               // QZS-7
    ['S43', ['C03', 'C61']],        // BDS-3 GEO-3
    ['S44', ['C02', 'C60']],        // BDS-3 GEO-2
]);

// Keep signal plots and the receiver's used flags independent of the sky view.
export function skyViewSatellites(satellites: readonly SVInfo[]) {
    const visible = satellites.filter((sv): sv is SVInfo & {lookAngles: LookAngles} => !!sv.lookAngles);
    const directions = new Map(visible.map(sv => [sv.id, sv.lookAngles]));
    return visible.filter(sv => !sbasHosts.get(sv.id)?.some(id => {
        const host = directions.get(id);
        if (!host) return false;
        // PRNs can be reassigned. Require the directions to agree to within
        // one degree, allowing for rounding and the azimuth wrap at north.
        const az = Math.abs(sv.lookAngles.azimuth - host.azimuth) % 360;
        return Math.min(az, 360 - az) <= 1 && Math.abs(sv.lookAngles.elevation - host.elevation) <= 1;
    }));
}
