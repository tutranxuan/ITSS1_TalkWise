const removeVietnamese = require('./normalizeVietnamese');

// Làm sạch query thô (cắt khoảng trắng, giới hạn độ dài)
function sanitizeRawQuery(q) {
  if (!q) return '';
  q = q.trim();
  if (q.length > 100) q = q.substring(0, 100);
  return q;
}

// Escape các ký tự đặc biệt để đưa vào RegExp an toàn
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Chuẩn hoá query: lowercase, không dấu, cờ hasAccents
function normalizeQuery(q) {
  const lower = (q || '').toLowerCase();
  const noAccent = removeVietnamese(lower);

  return {
    raw: q,
    lower,
    noAccent,
    regexSafe: escapeRegex(lower),
    regexSafeNoAccent: escapeRegex(noAccent),
    hasAccents: lower !== noAccent, // true nếu query có dấu tiếng Việt
  };
}

module.exports = {
  sanitizeRawQuery,
  normalizeQuery,
  escapeRegex,
};
