export const normalizeCompleted = (value: any): boolean => {
  // Handle boolean
  if (typeof value === "boolean") {
    return value;
  }
  // Handle number (0 = false, 1 = true)
  if (typeof value === "number") {
    return value === 1;
  }
  // Handle string ('0', '1', 'true', 'false')
  if (typeof value === "string") {
    return value === "1" || value === "true";
  }
  // Default to false
  return false;
};
