// Coax data: velocity factor and loss in dB per 100 m at 433 / 868 / 915 / 2450 MHz.
// Times Microwave LMR datasheets (k1·sqrt(f) + k2·f), Belden tables for RG types; РК types are typical reference figures,
// the GOST maximum is higher. Between the points the loss is interpolated on a log-log scale.
const CABLE_F = [433, 868, 915, 2450];
const COAX = [
  { name: "LMR-100A", vf: 0.66, loss: [50.9, 73.5, 75.6, 129.1], note: "ds" },
  { name: "LMR-195", vf: 0.8, loss: [25.0, 35.8, 36.8, 61.7], note: "ds" },
  { name: "LMR-240", vf: 0.84, loss: [17.0, 24.3, 25.0, 42.0], note: "ds" },
  { name: "LMR-400", vf: 0.85, loss: [8.7, 12.6, 12.9, 21.9], note: "ds" },
  { name: "RG-58", vf: 0.66, loss: [28.9, 43.9, 45.3, 87.3], note: "ds" },
  { name: "RG-174", vf: 0.66, loss: [65.5, 99.7, 103.2, 202.6], note: "ds" },
  { name: "RG-316", vf: 0.7, loss: [59.9, 87.8, 90.4, 156.7], note: "ds" },
  { name: "RG-213", vf: 0.66, loss: [14.8, 22.2, 22.9, 43.0], note: "ds" },
  { name: "РК 50-2-16", vf: 0.66, loss: [37.1, 55.3, 57.0, 91.0], note: "typ" },
  { name: "РК 50-3-13", vf: 0.66, loss: [38.1, 59.4, 61.4, 114.4], note: "typ" },
  { name: "РК 50-7-11", vf: 0.66, loss: [23.3, 36.5, 37.8, 70.4], note: "typ" },
];
function coaxLoss(c, f) { // dB per 100 m
  const F = CABLE_F, A = c.loss;
  let i = F.findIndex(x => f <= x);
  if (i <= 0) i = 1; // below 433 MHz: extend the first segment
  if (i < 0 || f > F[F.length - 1]) i = F.length - 1;
  const s = Math.log(A[i] / A[i - 1]) / Math.log(F[i] / F[i - 1]);
  return A[i - 1] * (f / F[i - 1]) ** s;
}
