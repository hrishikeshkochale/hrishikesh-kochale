'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { safeStorage } from '@/components/layout/events';
import { kmToMiles, metresToFeet } from '@/lib/geo';

type Units = 'imperial' | 'metric';
const UnitsContext = createContext<{ units: Units; setUnits: (u: Units) => void }>({ units: 'imperial', setUnits: () => {} });

export function UnitsProvider({ children }: { children: ReactNode }) {
  const [units, setUnitsState] = useState<Units>('imperial');
  useEffect(() => {
    const saved = safeStorage()?.getItem('hk-units');
    // Restores the visitor's saved preference after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === 'metric' || saved === 'imperial') setUnitsState(saved);
  }, []);
  const setUnits = (u: Units) => {
    setUnitsState(u);
    safeStorage()?.setItem('hk-units', u);
  };
  return <UnitsContext.Provider value={{ units, setUnits }}>{children}</UnitsContext.Provider>;
}

export function useUnits() {
  return useContext(UnitsContext);
}

export function UnitToggle() {
  const { units, setUnits } = useUnits();
  return (
    <div className="flex gap-1" role="group" aria-label="Units">
      <button type="button" className="tag cursor-pointer" aria-pressed={units === 'imperial'} onClick={() => setUnits('imperial')}>
        Miles and feet
      </button>
      <button type="button" className="tag cursor-pointer" aria-pressed={units === 'metric'} onClick={() => setUnits('metric')}>
        Kilometres and metres
      </button>
    </div>
  );
}

export function Distance({ km, digits = 1 }: { km: number | null | undefined; digits?: number }) {
  const { units } = useUnits();
  if (km == null) return <>Not recorded</>;
  const value = units === 'imperial' ? kmToMiles(km) : km;
  return (
    <>
      {value.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits })}
      <span className="ml-1 text-[0.8em] text-muted">{units === 'imperial' ? 'mi' : 'km'}</span>
    </>
  );
}

export function Elevation({ m }: { m: number | null | undefined }) {
  const { units } = useUnits();
  if (m == null) return <>Not recorded</>;
  const value = units === 'imperial' ? metresToFeet(m) : m;
  return (
    <>
      {Math.round(value).toLocaleString('en-US')}
      <span className="ml-1 text-[0.8em] text-muted">{units === 'imperial' ? 'ft' : 'm'}</span>
    </>
  );
}
