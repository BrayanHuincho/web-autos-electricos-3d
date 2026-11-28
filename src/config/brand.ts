export const brand = {
  name: 'ANDES',
  model: 'Uno',
  claim: 'Sube. Sin ruido.',
  whatsapp: '51999999999',
  reserveFee: 500,
  credits: { by: 'Brayan', href: '#' },
  modelCredit: { text: 'Modelo 3D "Car Concept" · Eric Chadwick / DGG, CC BY 4.0', href: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept' },
} as const;

export interface Trim { id: string; name: string; price: number; rangeKm: number; kwh: number; accel: number; hp: number; topKmh: number; drive: string }
export const trims: Trim[] = [
  { id: 'base', name: 'Uno', price: 159900, rangeKm: 480, kwh: 75, accel: 6.2, hp: 340, topKmh: 190, drive: 'Tracción trasera' },
  { id: 'largo', name: 'Uno Gran Autonomía', price: 189900, rangeKm: 620, kwh: 98, accel: 5.1, hp: 420, topKmh: 210, drive: 'Doble motor AWD' },
  { id: 'cumbre', name: 'Uno Cumbre', price: 229900, rangeKm: 560, kwh: 98, accel: 4.1, hp: 610, topKmh: 240, drive: 'Triple motor AWD' },
];

export interface Paint { id: string; name: string; hex: string; metal: number; rough: number; cc: number; price: number; hint: string }
export const paints: Paint[] = [
  { id: 'salar', name: 'Blanco Salar', hex: '#e9e6df', metal: .1, rough: .32, cc: 1, price: 0, hint: 'El blanco del salar de Uyuni al mediodía.' },
  { id: 'basalto', name: 'Negro Basalto', hex: '#0d0f12', metal: .55, rough: .28, cc: 1, price: 0, hint: 'Roca volcánica pulida.' },
  { id: 'cobre', name: 'Cobre Andino', hex: '#9a4f24', metal: .9, rough: .26, cc: 1, price: 6900, hint: 'El metal de la cordillera.' },
  { id: 'glaciar', name: 'Azul Glaciar', hex: '#6f9fb0', metal: .7, rough: .3, cc: 1, price: 6900, hint: 'Hielo del Pastoruri al amanecer.' },
  { id: 'niebla', name: 'Gris Niebla', hex: '#8a8f98', metal: .2, rough: .62, cc: .3, price: 9900, hint: 'Acabado mate, como la neblina de Lima.' },
];

export interface Option { id: string; name: string; price: number; detail: string }
export const wheels: Option[] = [
  { id: 'aero', name: 'Aero 20"', price: 0, detail: 'Máxima autonomía' },
  { id: 'sport', name: 'Sport 21"', price: 4900, detail: '−20 km de autonomía' },
];
export const interiors: Option[] = [
  { id: 'carbon', name: 'Carbón', price: 0, detail: 'Tejido reciclado negro' },
  { id: 'alpaca', name: 'Alpaca', price: 5900, detail: 'Tejido de fibra de alpaca natural' },
];

export const rangeFor = (trim: Trim, wheelId: string) => trim.rangeKm - (wheelId === 'sport' ? 20 : 0);

export interface Charger { id: string; city: string; place: string; lat: number; lng: number; kw: number; stalls: number; alt: number }
export const chargers: Charger[] = [
  { id: 'lim1', city: 'Lima', place: 'Miraflores · Larcomar', lat: -12.1318, lng: -77.0306, kw: 350, stalls: 8, alt: 80 },
  { id: 'lim2', city: 'Lima', place: 'San Isidro · Centro Empresarial', lat: -12.0977, lng: -77.0365, kw: 350, stalls: 6, alt: 110 },
  { id: 'lim3', city: 'Lima', place: 'La Molina · Av. Raúl Ferrero', lat: -12.0853, lng: -76.9447, kw: 150, stalls: 4, alt: 300 },
  { id: 'pch', city: 'Pachacámac', place: 'Panamericana Sur km 32', lat: -12.2310, lng: -76.8580, kw: 350, stalls: 6, alt: 70 },
  { id: 'ica', city: 'Ica', place: 'Huacachina', lat: -14.0875, lng: -75.7626, kw: 350, stalls: 6, alt: 410 },
  { id: 'naz', city: 'Nasca', place: 'Plaza de Armas', lat: -14.8277, lng: -74.9381, kw: 150, stalls: 4, alt: 520 },
  { id: 'aqp', city: 'Arequipa', place: 'Yanahuara', lat: -16.3920, lng: -71.5450, kw: 350, stalls: 8, alt: 2335 },
  { id: 'aba', city: 'Abancay', place: 'Av. Núñez', lat: -13.6370, lng: -72.8815, kw: 150, stalls: 4, alt: 2378 },
  { id: 'cus', city: 'Cusco', place: 'San Blas', lat: -13.5160, lng: -71.9750, kw: 350, stalls: 6, alt: 3399 },
  { id: 'puno', city: 'Puno', place: 'Malecón del Titicaca', lat: -15.8402, lng: -70.0219, kw: 150, stalls: 4, alt: 3827 },
  { id: 'hua', city: 'Huaraz', place: 'Av. Centenario', lat: -9.5278, lng: -77.5278, kw: 150, stalls: 4, alt: 3052 },
  { id: 'tru', city: 'Trujillo', place: 'Huanchaco', lat: -8.0790, lng: -79.1200, kw: 350, stalls: 6, alt: 30 },
  { id: 'chi', city: 'Chiclayo', place: 'Av. Balta', lat: -6.7714, lng: -79.8409, kw: 150, stalls: 4, alt: 30 },
  { id: 'piu', city: 'Piura', place: 'El Chipe', lat: -5.1945, lng: -80.6328, kw: 150, stalls: 4, alt: 50 },
];

export interface Trip { id: string; label: string; km: number; climb: number; stops: string[]; hours: number }
export const trips: Trip[] = [
  { id: 'cusco', label: 'Lima → Cusco', km: 1105, climb: 3330, stops: ['pch', 'ica', 'naz', 'aba', 'cus'], hours: 19.5 },
  { id: 'arequipa', label: 'Lima → Arequipa', km: 1010, climb: 2260, stops: ['pch', 'ica', 'naz', 'aqp'], hours: 15.5 },
  { id: 'huaraz', label: 'Lima → Huaraz', km: 405, climb: 2980, stops: ['lim3', 'hua'], hours: 7.5 },
  { id: 'piura', label: 'Lima → Piura', km: 980, climb: 0, stops: ['tru', 'chi', 'piu'], hours: 13 },
];
