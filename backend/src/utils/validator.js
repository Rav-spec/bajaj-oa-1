/**
 * Trims and validates if the edge matches X->Y format where X and Y are single uppercase letters A-Z.
 * Self-loops (X->X) are invalid.
 */
function validateEdge(edgeStr) {
  if (typeof edgeStr !== 'string') return { isValid: false, cleaned: '' };
  const cleaned = edgeStr.trim();
  const regex = /^[A-Z]->[A-Z]$/;
  if (!regex.test(cleaned)) {
    return { isValid: false, cleaned };
  }
  const [parent, child] = cleaned.split('->');
  if (parent === child) {
    return { isValid: false, cleaned };
  }
  return { isValid: true, cleaned };
}

module.exports = { validateEdge };
