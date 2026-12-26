const APOSTROPHE_REGEX = /['‘’ʻʼ`ʹ]/g;

const CYR_TO_LAT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j',
  з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu',
  я: 'ya', ў: "o'", қ: 'q', ғ: "g'", ҳ: 'h',
};

export function normalizeText(input) {
  if (!input) return '';
  return String(input)
    .toLowerCase()
    .replace(APOSTROPHE_REGEX, "'")
    .trim();
}

export function cyrillicToLatin(input) {
  const normalized = normalizeText(input);
  let result = '';
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    result += CYR_TO_LAT[ch] ?? ch;
  }
  return result;
}

export function latinToSearchable(input) {
  return cyrillicToLatin(input).replace(/['\s\-()]/g, '');
}

/**
 * Checks if `target` matches `query` across Latin, Uzbek Cyrillic, and Russian scripts,
 * or by raw digits (useful for phone numbers).
 */
export function smartMatch(target, query) {
  if (!query) return true;
  if (!target) return false;

  const normTarget = normalizeText(target);
  const normQuery = normalizeText(query);

  if (normTarget.includes(normQuery)) return true;

  const latTarget = cyrillicToLatin(normTarget);
  const latQuery = cyrillicToLatin(normQuery);

  if (latTarget.includes(latQuery)) return true;

  const compactTarget = latinToSearchable(normTarget);
  const compactQuery = latinToSearchable(normQuery);

  if (compactQuery && compactTarget.includes(compactQuery)) return true;

  return false;
}
