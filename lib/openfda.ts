import { NormalizedMedicine, RawFDAItem, RawFDAResponse, SafetyStatus } from '@/types/medicine';
import { FDA_NOT_FOUND_CODE, FDA_TIMEOUT_MS } from './constants';

// Local dictionary mapping single-ingredient generics to common Indian brand names.
// Only single-ingredient drugs are mapped; combination drugs are excluded to avoid
// prescription errors. Aliases (e.g. HYDROCHLORIDE salt forms) point to the same array
// as their canonical key — edit the canonical entry, aliases update automatically.
const _BRANDS: Record<string, string[]> = {
  'PARACETAMOL':   ['Dolo 650', 'Calpol', 'Crocin'],
  'IBUPROFEN':     ['Brufen', 'Ibugesic'],
  'CETIRIZINE':    ['Alerid', 'Okacet', 'Cetzine'],
  'METFORMIN':     ['Glycomet', 'Obimet'],
  'AMOXICILLIN':   ['Mox', 'Novamox'],
  'ATORVASTATIN':  ['Lipvas', 'Atorva', 'Tonact'],
};

const INDIAN_BRAND_MAP: Record<string, string[]> = {
  ..._BRANDS,
  'ACETAMINOPHEN':            _BRANDS['PARACETAMOL'],
  'CETIRIZINE HYDROCHLORIDE': _BRANDS['CETIRIZINE'],
  'METFORMIN HYDROCHLORIDE':  _BRANDS['METFORMIN'],
  'ATORVASTATIN CALCIUM':     _BRANDS['ATORVASTATIN'],
};

/**
 * Cleans the zero-width spaces and redundant headings from FDA label texts.
 */
export function cleanText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\u200b/g, '') // remove zero-width space
    .replace(/^Active ingredient[s]?\s*(Active ingredient[s]?)?/i, '')
    .replace(/^Purpose[s]?\s*(Purpose[s]?)?/i, '')
    .replace(/^Use[s]?\s*(Use[s]?)?/i, '')
    .replace(/^Warning[s]?\s*(Warning[s]?)?/i, '')
    .replace(/^Direction[s]?\s*(Direction[s]?)?/i, '')
    .replace(/^Inactive ingredient[s]?\s*(Inactive ingredient[s]?)?/i, '')
    .trim();
}

/**
 * Safely splits raw long text strings into clean arrays of paragraphs or list items.
 */
export function splitParagraphs(text: string | string[] | undefined): string[] {
  if (!text) return [];
  const rawText = Array.isArray(text) ? text.join('\n') : text;
  const cleaned = cleanText(rawText);

  // Split by common bullet points, newlines, or sentence structures
  const lines = cleaned
    .split(/\n|•|\b-\b|■/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  // If there are no line-breaks or lists, split by sentences if it's very long
  if (lines.length <= 1 && cleaned.length > 180) {
    const sentences = cleaned
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
    return sentences;
  }

  return lines;
}

/**
 * Checks if a drug is single ingredient based on substances list and text analysis.
 */
export function checkIsSingleIngredient(item: RawFDAItem): boolean {
  if (item.openfda?.substance_name) {
    return item.openfda.substance_name.length === 1;
  }
  
  // Fallback string analysis
  const generic = item.openfda?.generic_name?.[0] || '';
  if (!generic) return true;
  
  const lowers = generic.toLowerCase();
  return !lowers.includes('and') && !lowers.includes('with') && !lowers.includes(',') && !lowers.includes('+');
}

/**
 * Looks up Indian brand alternatives if it's a single ingredient generic.
 */
export function findIndianAlternatives(item: RawFDAItem): { alternatives: string[]; isSingle: boolean } {
  const isSingle = checkIsSingleIngredient(item);
  if (!isSingle) {
    return { alternatives: [], isSingle: false };
  }

  // Check substances array
  const substances = item.openfda?.substance_name || [];
  if (substances.length === 1) {
    const key = substances[0].toUpperCase();
    if (INDIAN_BRAND_MAP[key]) {
      return { alternatives: INDIAN_BRAND_MAP[key], isSingle: true };
    }
  }

  // Fallback to generic name string matching
  const genericStr = (item.openfda?.generic_name?.[0] || '').toUpperCase().trim();
  for (const [key, brands] of Object.entries(INDIAN_BRAND_MAP)) {
    if (genericStr.includes(key) || key.includes(genericStr)) {
      return { alternatives: brands, isSingle: true };
    }
  }

  return { alternatives: [], isSingle: true };
}

/**
 * Derives safety levels for Pregnancy, Alcohol, Driving, and Kidney/Liver warning from raw text.
 */
export function deriveSafetyMatrix(item: RawFDAItem): NormalizedMedicine['safety'] {
  // Substring matching on concatenated label text is intentionally simple — it avoids
  // an NLP dependency at the cost of occasional false positives (e.g. "liver transplant
  // indication" may trigger a kidney/liver Caution flag for a patient-facing drug). Acceptable
  // for an educational directory; should not be used for clinical decision support.
  const warningsText = [
    ...(item.warnings || []),
    ...(item.do_not_use || []),
    ...(item.pregnancy_or_breast_feeding || []),
    ...(item.ask_doctor || []),
    ...(item.ask_doctor_or_pharmacist || []),
    ...(item.stop_use || [])
  ].join(' ').toLowerCase();

  const activeIngredientText = (item.active_ingredient || []).join(' ').toLowerCase();
  const fullContext = (warningsText + ' ' + activeIngredientText).trim();

  // 1. Pregnancy Safety
  let pregnancy: SafetyStatus = { level: 'Not specified on label', text: 'Not specified on the label.' };
  const pregSection = (item.pregnancy_or_breast_feeding || []).join(' ').trim();
  
  if (pregSection || fullContext.includes('pregnant') || fullContext.includes('pregnancy') || fullContext.includes('breast-feeding') || fullContext.includes('nursing')) {
    const textContext = pregSection || cleanText(item.warnings?.[0] || '');
    if (fullContext.includes('do not use if you are pregnant') || fullContext.includes('contraindicated in pregnancy') || fullContext.includes('especially important not to use') || fullContext.includes('ask a health professional before use. it is especially important not to use')) {
      pregnancy = {
        level: 'Unsafe',
        text: textContext ? cleanText(textContext) : 'Avoid during pregnancy unless directed by a doctor.'
      };
    } else {
      pregnancy = {
        level: 'Caution',
        text: textContext ? cleanText(textContext) : 'Ask a healthcare professional before use during pregnancy or breastfeeding.'
      };
    }
  }

  // 2. Alcohol Warning
  let alcohol: SafetyStatus = { level: 'Not specified on label', text: 'Not specified on the label.' };
  if (fullContext.includes('alcohol') || fullContext.includes('drinks') || fullContext.includes('drinking')) {
    if (fullContext.includes('liver damage') || fullContext.includes('stomach bleeding') || fullContext.includes('severe bleeding') || fullContext.includes('do not drink')) {
      alcohol = {
        level: 'Unsafe',
        text: 'Avoid alcohol. Concomitant use increases the risk of severe stomach bleeding or liver damage.'
      };
    } else {
      alcohol = {
        level: 'Caution',
        text: 'Consult doctor. Alcohol consumption may interact with the drug or worsen side effects.'
      };
    }
  }

  // 3. Driving Warning
  let driving: SafetyStatus = { level: 'Not specified on label', text: 'Not specified on the label.' };
  if (fullContext.includes('drowsy') || fullContext.includes('drowsiness') || fullContext.includes('dizzy') || fullContext.includes('dizziness') || fullContext.includes('alertness') || fullContext.includes('drive') || fullContext.includes('machinery') || fullContext.includes('sleepy')) {
    if (fullContext.includes('cause drowsiness') || fullContext.includes('do not drive') || fullContext.includes('avoid driving') || fullContext.includes('use caution')) {
      driving = {
        level: 'Caution',
        text: 'May cause drowsiness or dizziness. Avoid driving or operating machinery if affected.'
      };
    } else {
      driving = {
        level: 'Caution',
        text: 'Use caution. May impair mental alertness or coordination.'
      };
    }
  }

  // 4. Kidney/Liver Interaction
  let kidneyLiver: SafetyStatus = { level: 'Not specified on label', text: 'Not specified on the label.' };
  if (fullContext.includes('liver') || fullContext.includes('kidney') || fullContext.includes('renal') || fullContext.includes('hepatic') || fullContext.includes('cirrhosis')) {
    if (fullContext.includes('liver disease') || fullContext.includes('kidney disease') || fullContext.includes('renal impairment') || fullContext.includes('cirrhosis') || fullContext.includes('ask a doctor before use if you have liver')) {
      kidneyLiver = {
        level: 'Caution',
        text: 'Use with caution. Consult doctor before use if you have active liver or kidney disease.'
      };
    } else {
      kidneyLiver = {
        level: 'Caution',
        text: 'Consult doctor before use if you have kidney or liver issues.'
      };
    }
  }

  return { pregnancy, alcohol, driving, kidneyLiver };
}

/**
 * Normalizes raw FDA items into clean NormalizedMedicine items that are safe to render.
 */
export function normalizeFDAItem(item: RawFDAItem): NormalizedMedicine {
  const openfda = item.openfda;
  
  // Safe Fallback Brand & Generic Name checks
  let brandName = 'Not listed on label';
  let genericName = 'Not listed on label';
  let manufacturer = 'Not listed on label';
  let route = 'Not listed on label';
  let productType = 'Not listed on label';

  if (openfda) {
    brandName = openfda.brand_name?.[0] || openfda.generic_name?.[0] || 'Unknown Brand';
    genericName = openfda.generic_name?.[0] || 'Not listed on label';
    manufacturer = openfda.manufacturer_name?.[0] || 'Not listed on label';
    route = openfda.route?.[0] || 'Not listed on label';
    productType = openfda.product_type?.[0] || 'Not listed on label';
  } else {
    // Attempt fallback from active ingredients
    const rawActive = item.active_ingredient?.[0] || '';
    if (rawActive) {
      const cleanedActive = cleanText(rawActive).split('\n')[0].split(',')[0].trim();
      brandName = cleanedActive ? `Generic ${cleanedActive}` : 'Generic Medicine';
      genericName = cleanedActive || 'Not listed on label';
    } else {
      brandName = 'Generic Medicine';
    }
  }

  const activeIngredients = splitParagraphs(item.active_ingredient);
  const purpose = splitParagraphs(item.purpose);
  const indications = splitParagraphs(item.indications_and_usage);
  const warnings = splitParagraphs(item.warnings);
  const dosage = splitParagraphs(item.dosage_and_administration);
  const inactiveIngredients = splitParagraphs(item.inactive_ingredient);

  const doNotUse = splitParagraphs(item.do_not_use);
  const askDoctor = splitParagraphs(item.ask_doctor);
  const stopUse = splitParagraphs(item.stop_use);

  const { alternatives: indianAlternatives, isSingle: isSingleIngredient } = findIndianAlternatives(item);
  const safety = deriveSafetyMatrix(item);

  return {
    id: item.id || item.set_id || 'unknown',
    setId: item.set_id || '',
    brandName,
    genericName,
    manufacturer,
    route,
    productType,
    activeIngredients: activeIngredients.length > 0 ? activeIngredients : ['Not listed on label'],
    purpose: purpose.length > 0 ? purpose : ['Not listed on label'],
    indications: indications.length > 0 ? indications : ['Not listed on label'],
    warnings: warnings.length > 0 ? warnings : ['Not listed on label'],
    dosage: dosage.length > 0 ? dosage : ['Not listed on label'],
    inactiveIngredients: inactiveIngredients.length > 0 ? inactiveIngredients : ['Not listed on label'],
    doNotUse,
    askDoctor,
    stopUse,
    safety,
    indianAlternatives,
    isSingleIngredient
  };
}

/**
 * Public function to fetch and query drug labels from openFDA API with timeout.
 */
export async function queryFDA(searchQuery: string, limit = 10): Promise<NormalizedMedicine[]> {
  const url = `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(searchQuery)}&limit=${limit}`;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FDA_TIMEOUT_MS);

  try {
    // no-store: search results must always be fresh — stale caching would hide new FDA labels
    const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timeoutId);

    if (response.status === 404) {
      // openFDA API returns 404 for empty query matches
      return [];
    }

    if (!response.ok) {
      throw new Error(`FDA API error: ${response.status} ${response.statusText}`);
    }

    const data: RawFDAResponse = await response.json();
    
    if (data.error && data.error.code === FDA_NOT_FOUND_CODE) {
      return [];
    }

    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.map(normalizeFDAItem);
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('API Request timed out (limit 8s). Please try again.');
    }
    throw error;
  }
}
