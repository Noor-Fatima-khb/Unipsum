import { getLocale } from '../data/locales.js';
import { person } from './people.js';

// Adult reference intervals in US conventional units, with the factor to SI.
// Ranges follow commonly published adult values; individual labs vary.
// [key, name, unit, low, high, (sex-specific {f:[lo,hi], m:[lo,hi]}), siUnit, siFactor, decimals, criticalLow, criticalHigh]
const A = (key, name, unit, lo, hi, opts = {}) => ({ key, name, unit, lo, hi, ...opts });

export const PANELS = {
  cbc: {
    name: 'Complete Blood Count (CBC)', specimen: 'Whole blood (EDTA)',
    analytes: [
      A('wbc', 'White blood cells', '×10³/µL', 4.5, 11.0, { si: ['×10⁹/L', 1], dp: 1, crit: [2.0, 30] }),
      A('rbc', 'Red blood cells', '×10⁶/µL', 4.1, 5.9, { sex: { f: [4.1, 5.1], m: [4.5, 5.9] }, si: ['×10¹²/L', 1], dp: 2 }),
      A('hgb', 'Hemoglobin', 'g/dL', 12, 17.5, { sex: { f: [12.0, 15.5], m: [13.5, 17.5] }, si: ['g/L', 10], dp: 1, siDp: 0, crit: [7, 20] }),
      A('hct', 'Hematocrit', '%', 36, 53, { sex: { f: [36, 46], m: [41, 53] }, si: ['L/L', 0.01], dp: 1, siDp: 2 }),
      A('mcv', 'MCV', 'fL', 80, 100, { dp: 0 }),
      A('mch', 'MCH', 'pg', 27, 33, { dp: 1 }),
      A('mchc', 'MCHC', 'g/dL', 32, 36, { si: ['g/L', 10], dp: 1, siDp: 0 }),
      A('rdw', 'RDW', '%', 11.5, 14.5, { dp: 1 }),
      A('plt', 'Platelets', '×10³/µL', 150, 400, { si: ['×10⁹/L', 1], dp: 0, crit: [20, 1000] })
    ]
  },
  bmp: {
    name: 'Basic Metabolic Panel (BMP)', specimen: 'Serum',
    analytes: [
      A('glu', 'Glucose (fasting)', 'mg/dL', 70, 99, { si: ['mmol/L', 0.0555], dp: 0, siDp: 1, crit: [50, 400] }),
      A('bun', 'Urea nitrogen (BUN)', 'mg/dL', 7, 20, { si: ['mmol/L urea', 0.357], dp: 0, siDp: 1 }),
      A('cr', 'Creatinine', 'mg/dL', 0.6, 1.35, { sex: { f: [0.59, 1.04], m: [0.74, 1.35] }, si: ['µmol/L', 88.4], dp: 2, siDp: 0 }),
      A('na', 'Sodium', 'mmol/L', 135, 145, { dp: 0, crit: [120, 160] }),
      A('k', 'Potassium', 'mmol/L', 3.5, 5.1, { dp: 1, crit: [2.8, 6.2] }),
      A('cl', 'Chloride', 'mmol/L', 98, 107, { dp: 0 }),
      A('co2', 'Bicarbonate (CO₂)', 'mmol/L', 22, 29, { dp: 0 }),
      A('ca', 'Calcium', 'mg/dL', 8.6, 10.3, { si: ['mmol/L', 0.2495], dp: 1, siDp: 2, crit: [6.5, 13] })
    ]
  },
  lipid: {
    name: 'Lipid Panel', specimen: 'Serum (fasting)',
    analytes: [
      A('tc', 'Total cholesterol', 'mg/dL', 125, 199, { si: ['mmol/L', 0.02586], dp: 0, siDp: 1, refText: '< 200' }),
      A('ldl', 'LDL cholesterol', 'mg/dL', 50, 99, { si: ['mmol/L', 0.02586], dp: 0, siDp: 1, refText: '< 100' }),
      A('hdl', 'HDL cholesterol', 'mg/dL', 40, 90, { sex: { f: [50, 95], m: [40, 80] }, si: ['mmol/L', 0.02586], dp: 0, siDp: 1, refText: { f: '> 50', m: '> 40' }, lowOnly: true }),
      A('tg', 'Triglycerides', 'mg/dL', 50, 149, { si: ['mmol/L', 0.01129], dp: 0, siDp: 1, refText: '< 150' })
    ]
  },
  thyroid: {
    name: 'Thyroid Function', specimen: 'Serum',
    analytes: [
      A('tsh', 'TSH', 'mIU/L', 0.4, 4.0, { dp: 2 }),
      A('ft4', 'Free T4', 'ng/dL', 0.8, 1.8, { si: ['pmol/L', 12.87], dp: 2, siDp: 1 })
    ]
  },
  a1c: {
    name: 'Hemoglobin A1c', specimen: 'Whole blood (EDTA)',
    analytes: [A('a1c', 'HbA1c', '%', 4.0, 5.6, { si: ['mmol/mol', 'ifcc'], dp: 1, siDp: 0, refText: '< 5.7' })]
  },
  liver: {
    name: 'Liver Function', specimen: 'Serum',
    analytes: [
      A('alt', 'ALT', 'U/L', 7, 56, { dp: 0 }),
      A('ast', 'AST', 'U/L', 10, 40, { dp: 0 }),
      A('alp', 'Alkaline phosphatase', 'U/L', 44, 147, { dp: 0 }),
      A('tbil', 'Total bilirubin', 'mg/dL', 0.1, 1.2, { si: ['µmol/L', 17.1], dp: 1, siDp: 0 }),
      A('alb', 'Albumin', 'g/dL', 3.5, 5.0, { si: ['g/L', 10], dp: 1, siDp: 0 })
    ]
  }
};

// Clinical "profiles" shift several analytes together so a panel tells a
// coherent story (iron-deficiency anaemia is low Hgb *and* low MCV *and* high RDW).
// Values are z-scores relative to the reference interval (0 = mid-range, ±2 ≈ limits).
export const PROFILES = {
  healthy: {},
  'iron-deficiency': { hgb: -3.2, hct: -3, mcv: -3.5, mch: -3.2, rdw: 3.5, rbc: -1.5, plt: 1.2 },
  prediabetes: { glu: 3.4, a1c: 3.0, tg: 2.4, hdl: -1.6 },
  'type-2-diabetes': { glu: 7, a1c: 6.5, tg: 3.4, hdl: -2.2, ldl: 2.6, tc: 2.4 },
  'high-cholesterol': { tc: 3.4, ldl: 3.8, tg: 2.2, hdl: -1 },
  'kidney-disease': { cr: 6, bun: 5, k: 2.6, co2: -2.4, hgb: -2.2, ca: -2 },
  hypothyroid: { tsh: 6, ft4: -2.8, tc: 2, ldl: 2 },
  'fatty-liver': { alt: 3.2, ast: 2.2, tg: 2.6, glu: 1.6 }
};

// IFCC HbA1c (mmol/mol) = (NGSP% − 2.15) × 10.929
const ifcc = (pct) => (pct - 2.15) * 10.929;

function round(v, dp) { const f = 10 ** dp; return Math.round(v * f) / f; }

/**
 * labReport(r, { locale, panels, profile, units }) → a lab report with
 * realistic values, sex-specific reference ranges, H/L/critical flags and the
 * unit system that locale actually reports in (mg/dL vs mmol/L).
 * SYNTHETIC — for UI mockups and testing only, never for clinical use.
 */
export function labReport(r, opts = {}) {
  const loc = getLocale(opts.locale || 'en-US');
  const profileName = opts.profile || r.weighted([['healthy', 55], ['prediabetes', 10], ['iron-deficiency', 8], ['high-cholesterol', 10], ['hypothyroid', 5], ['kidney-disease', 4], ['fatty-liver', 5], ['type-2-diabetes', 3]]);
  const profile = PROFILES[profileName];
  if (!profile) throw new Error(`Unknown profile "${profileName}". Try one of: ${Object.keys(PROFILES).join(', ')}`);
  const panelKeys = opts.panels || ['cbc', 'bmp', 'lipid'];
  const si = (opts.units || loc.units) === 'si';
  const patient = person(r.fork('patient'), { locale: loc.code, age: opts.age });
  const sex = patient.sex;

  const panels = panelKeys.map((pk) => {
    const p = PANELS[pk];
    if (!p) throw new Error(`Unknown panel "${pk}". Try: ${Object.keys(PANELS).join(', ')}`);
    return {
      key: pk,
      name: p.name,
      specimen: p.specimen,
      results: p.analytes.map((a) => {
        const [lo, hi] = a.sex ? a.sex[sex] : [a.lo, a.hi];
        const mid = (lo + hi) / 2, half = (hi - lo) / 2;
        const z = (profile[a.key] || 0) + r.normal(0, 0.55);
        let v = Math.max(lo * 0.2, mid + (z * half) / 2);
        let flag = '';
        if (a.lowOnly) { if (v < lo) flag = 'L'; }
        else if (a.refText && !a.sex) { if (v > hi) flag = 'H'; }
        else if (v < lo) flag = 'L'; else if (v > hi) flag = 'H';
        if (a.crit && (v < a.crit[0] || v > a.crit[1])) flag = flag + flag; // LL / HH
        let unit = a.unit, value = v, dp = a.dp, rlo = lo, rhi = hi;
        if (si && a.si) {
          unit = a.si[0];
          const conv = a.si[1] === 'ifcc' ? ifcc : (x) => x * a.si[1];
          value = conv(v); rlo = conv(lo); rhi = conv(hi);
          dp = a.siDp !== undefined ? a.siDp : a.dp;
        }
        const refText = a.refText
          ? (typeof a.refText === 'object' ? a.refText[sex] : a.refText).replace(/[\d.]+/, (n) => String(round(si && a.si ? (a.si[1] === 'ifcc' ? ifcc(+n) : +n * a.si[1]) : +n, dp)))
          : `${rlo.toFixed(dp)}–${rhi.toFixed(dp)}`;
        return { key: a.key, test: a.name, value: round(value, dp), display: value.toFixed(dp), unit, reference: refText, flag };
      })
    };
  });

  const collected = new Date(Date.now() - r.int(1, 20) * 864e5);
  collected.setUTCHours(r.int(7, 11), r.pick([0, 12, 25, 40, 55]), 0, 0);
  const reported = new Date(collected.getTime() + r.int(3, 30) * 3600e3);
  return {
    disclaimer: 'SYNTHETIC DATA — generated for design and testing. Not a real patient, not for clinical use.',
    accession: 'A' + r.digits(2) + '-' + r.digits(7),
    mrn: 'MRN ' + r.digits(8),
    patient: { name: patient.fullName, latinName: patient.latinName, sex: sex === 'f' ? 'F' : 'M', age: patient.age, dob: patient.birthDate },
    orderingPhysician: (() => { const d = person(r.fork('dr'), { locale: loc.code }); return (loc.countryCode === 'JP' ? d.fullName + ' 医師' : loc.countryCode === 'KR' ? d.fullName + ' 의사' : 'Dr. ' + d.latinName); })(),
    collectedAt: collected.toISOString(),
    reportedAt: reported.toISOString(),
    unitSystem: si ? 'SI' : 'conventional',
    profile: profileName,
    panels
  };
}

export function labRows(report) {
  return report.panels.flatMap((p) => p.results.map((x) => ({
    patient: report.patient.name, panel: p.name, test: x.test, value: x.display, unit: x.unit, reference: x.reference, flag: x.flag
  })));
}
