/**
 * Pick only explicit whitelisted properties from a request body to prevent mass assignment.
 */
const pickFields = (source, allowedKeys) => {
  if (!source || typeof source !== "object") return {};
  const result = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
};

/**
 * Coerce a query parameter to a safe trimmed string when valid; otherwise undefined.
 */
const asQueryString = (value, maxLength = 120) => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLength);
};

module.exports = { pickFields, asQueryString };
