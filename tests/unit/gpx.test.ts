import { describe, expect, it } from 'vitest';
import { elevationChange, parseGpx, parseProfile, resample, summarizeTrack } from '@/lib/gpx';

const gpx = `<?xml version="1.0"?>
<gpx><trk><trkseg>
  <trkpt lat="38.5500" lon="-78.3000"><ele>300</ele></trkpt>
  <trkpt lat="38.5600" lon="-78.3000"><ele>420</ele></trkpt>
  <trkpt lat="38.5700" lon="-78.3000"><ele>418</ele></trkpt>
  <trkpt lat="38.5800" lon="-78.3000"><ele>600</ele></trkpt>
</trkseg></trk></gpx>`;

describe('GPX parsing', () => {
  it('reads track points with elevation', () => {
    const points = parseGpx(gpx);
    expect(points).toHaveLength(4);
    expect(points[0]).toEqual({ lat: 38.55, lng: -78.3, ele: 300 });
  });

  it('ignores small GPS noise when computing gain', () => {
    expect(elevationChange([300, 420, 418, 600]).gain).toBe(300);
    expect(elevationChange([100, 101, 100, 101, 100]).gain).toBe(0);
  });

  it('summarizes distance, gain and profile', () => {
    const summary = summarizeTrack(parseGpx(gpx), 10)!;
    expect(summary.distanceKm).toBeGreaterThan(3.2);
    expect(summary.distanceKm).toBeLessThan(3.4);
    expect(summary.gainM).toBe(300);
    expect(summary.profile).toHaveLength(10);
    expect(summary.maxEleM).toBe(600);
  });

  it('resamples evenly and parses manual profiles', () => {
    expect(resample([0, 1, 2], [0, 10, 20], 5)).toEqual([0, 5, 10, 15, 20]);
    expect(parseProfile('300, 320,  410\n500')).toEqual([300, 320, 410, 500]);
  });
});
