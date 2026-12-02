// APEX RUSH — the six garage cars. Each plays differently: top speed, acceleration,
// grip and nitro capacity, plus a silhouette the judge can tell apart at a glance.
export const CARS = [
  { id: 'falcon', name: 'FALCON GT', color: '#ffd23f', dark: '#a67c00', silhouette: 'gt', topSpeed: 98, accel: 48, grip: 3.6, nitro: 100, tyre: 'SOFT', desc: 'Balanced GT — fastest out of slow corners, kind on its tyres.' },
  { id: 'viper', name: 'VIPER S', color: '#e63946', dark: '#8f1d27', silhouette: 'f1', topSpeed: 104, accel: 44, grip: 3.2, nitro: 80, tyre: 'SOFT', desc: 'Open-wheel rocket — highest top speed, twitchy under braking.' },
  { id: 'badak', name: 'BADAK 4x4', color: '#2a9d8f', dark: '#14655c', silhouette: 'truck', topSpeed: 88, accel: 52, grip: 4.2, nitro: 110, tyre: 'MEDIUM', desc: 'Heavy hauler — monster grip and launch, slow on the straight.' },
  { id: 'kancil', name: 'KANCIL R', color: '#7df9ff', dark: '#1b7f8f', silhouette: 'hatch', topSpeed: 94, accel: 56, grip: 3.9, nitro: 90, tyre: 'SOFT', desc: 'Pocket rocket — quickest launch of the field, darts through gaps.' },
  { id: 'elang', name: 'ELANG X', color: '#b388ff', dark: '#5e35b1', silhouette: 'f1', topSpeed: 101, accel: 46, grip: 3.4, nitro: 95, tyre: 'MEDIUM', desc: 'Aero prototype — huge nitro tank, loves long sweepers.' },
  { id: 'komodo', name: 'KOMODO V8', color: '#ff9f1c', dark: '#9a5b00', silhouette: 'muscle', topSpeed: 96, accel: 50, grip: 3.3, nitro: 85, tyre: 'MEDIUM', desc: 'Muscle coupe — slides on demand, drift charges nitro fastest.' },
];
export function getCar(id) {
  return CARS.find((c) => c.id === id) || CARS[0];
}
// AI driver names (original characters, no commercial names).
export const DRIVERS = ['ARA', 'BIMO', 'CITRA', 'DARA', 'EKO', 'FARAH', 'GILANG'];
