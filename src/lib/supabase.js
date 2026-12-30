import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://rmqtopxawrrgntcqqnpa.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJtcXRvcHhhd3JyZ250Y3FxbnBhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3OTIxMzQsImV4cCI6MjA5ODM2ODEzNH0.HoExHY9oNFdryWUC2u2UELLPfBNhH3P4L3zS03dvELA';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export function makeSlug(sciName, index) {
  const base = (sciName || `species-${index}`)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `species-${index}`;
}

export async function getAllOrganisms() {
  let allData = [];
  let from = 0;
  const step = 1000;
  let hasMore = true;

  while (hasMore) {
    const { data, error } = await supabase
      .from('organisms')
      .select('name_ar, scientific_name, kingdom, class, conservation_status, description, image')
      .range(from, from + step - 1);

    if (error) throw error;

    if (data && data.length > 0) {
      allData = allData.concat(data);
      from += step;
      if (data.length < step) hasMore = false;
    } else {
      hasMore = false;
    }
  }

  const usedSlugs = new Set();
  return allData.map((item, idx) => {
    let slug = makeSlug(item.scientific_name, idx);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${idx}`;
    }
    usedSlugs.add(slug);
    return { ...item, slug };
  });
}

export function getIUCNInfo(rawStatus) {
  const map = {
    EX: { code: 'EX', label: 'منقرض (EX)' },
    EW: { code: 'EW', label: 'منقرض في البرية (EW)' },
    CR: { code: 'CR', label: 'مهدد بالانقراض بشكل حرج (CR)' },
    EN: { code: 'EN', label: 'مهدد بالانقراض (EN)' },
    VU: { code: 'VU', label: 'معرض للخطر (VU)' },
    NT: { code: 'NT', label: 'قريب من التهديد (NT)' },
    LC: { code: 'LC', label: 'غير مهدد / أقل قلقاً (LC)' },
    DD: { code: 'DD', label: 'نقص في البيانات (DD)' },
    NE: { code: 'NE', label: 'غير مقيم (NE)' }
  };
  if (!rawStatus) return { code: 'NE', label: 'غير محدد' };
  const clean = rawStatus.trim().toUpperCase();
  for (const key of Object.keys(map)) {
    if (clean === key || clean.includes(key)) return map[key];
  }
  return { code: 'NE', label: rawStatus };
}
