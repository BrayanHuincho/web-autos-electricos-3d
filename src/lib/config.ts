import { interiors, paints, rangeFor, trims, wheels } from '../config/brand';

export interface Config { trim: string; color: string; wheel: string; interior: string }
export const defaults: Config = { trim: 'largo', color: 'cobre', wheel: 'aero', interior: 'carbon' };

export const readConfig = (search = location.search): Config => {
  const q = new URLSearchParams(search), pick = <T extends { id: string }>(list: T[], k: string, d: string) => (list.some((x) => x.id === q.get(k)) ? q.get(k)! : d);
  return { trim: pick(trims, 'trim', defaults.trim), color: pick(paints, 'color', defaults.color), wheel: pick(wheels, 'wheel', defaults.wheel), interior: pick(interiors, 'interior', defaults.interior) };
};
export const toQuery = (c: Config) => new URLSearchParams(c as unknown as Record<string, string>).toString();

export const summarize = (c: Config) => {
  const trim = trims.find((t) => t.id === c.trim)!, paint = paints.find((p) => p.id === c.color)!;
  const wheel = wheels.find((w) => w.id === c.wheel)!, interior = interiors.find((i) => i.id === c.interior)!;
  return { trim, paint, wheel, interior, price: trim.price + paint.price + wheel.price + interior.price, range: rangeFor(trim, wheel.id) };
};

export const soles = (n: number) => `S/ ${n.toLocaleString('es-PE')}`;
