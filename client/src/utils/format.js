// BDT price, e.g. 12000 -> "৳ 12,000"
export function formatPrice(value) {
  return `৳ ${Number(value).toLocaleString('en-IN')}`;
}

// 8 -> "8 months", 12 -> "1 year", 30 -> "2 yr 6 mo"
export function formatAge(months) {
  const total = Number(months) || 0;
  if (total < 12) return `${total} ${total === 1 ? 'month' : 'months'}`;
  const years = Math.floor(total / 12);
  const rest = total % 12;
  if (rest === 0) return `${years} ${years === 1 ? 'year' : 'years'}`;
  return `${years} yr ${rest} mo`;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// "just now", "12 min ago", "3 hr ago", "2 days ago", then a date.
export function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  return formatDate(iso);
}

export function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

export function firstName(name = '') {
  return name.trim().split(/\s+/)[0] || 'there';
}
