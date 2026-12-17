const FIGMA_CATEGORY_LABELS = {
  'Food and beverages': 'Food & Drinks',
  'Clothing and fashion': 'Fashion',
  'Beauty services': 'Beauty & Personal Care',
  'Tutoring and academic support': 'Education & Tutoring',
  'Digital services': 'Digital Services',
  Other: 'Other Services',
};

export function displayCategoryName(name) {
  if (!name) return '';
  return FIGMA_CATEGORY_LABELS[name] || name;
}

export function formatPrice(price) {
  if (price === null || price === undefined) return null;
  const num = Number(price);
  if (Number.isNaN(num)) return null;
  const isWhole = Math.abs(num - Math.round(num)) < 0.001;
  return `ETB ${num.toLocaleString('en-US', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeTime(isoStr) {
  if (!isoStr) return '';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return '';
  const diffSec = Math.floor((Date.now() - dt.getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function eatTodayString() {
  const now = new Date();
  const eatMs = now.getTime() + 3 * 60 * 60 * 1000;
  return new Date(eatMs).toISOString().slice(0, 10);
}

export function eatMaxDateString(days = 180) {
  const now = new Date();
  const maxMs = now.getTime() + (3 * 60 * 60 + days * 86400) * 1000;
  return new Date(maxMs).toISOString().slice(0, 10);
}
