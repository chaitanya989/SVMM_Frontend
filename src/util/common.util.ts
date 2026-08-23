/**
 * Checks if required permissions exist within the user's permission array.
 * 
 * @param userPermissions - Array of permissions the user has e.g., ['a', 'b', 'c']
 * @param required - A single permission string e.g., 'a' OR an array of required permissions e.g., ['a', 'b']
 * @returns boolean - True if conditions are met, otherwise false
 */
export function hasPermission(userPermissions: string[], required: string | string[]): boolean {
    // If the second parameter is an array, ALL items must exist in the first array
    if (Array.isArray(required)) {
        return required.every(perm => userPermissions.includes(perm));
    }

    // If the second parameter is a single string, it just checks if it exists
    return userPermissions.includes(required);
}

/**
 * Formats a number with commas as thousand separators
 * @param value - The number or string to format
 * @returns Formatted string with commas
 */
export const formatNumberWithComma = (value: number | string) => {
    if (value === null || value === undefined || value === "") return "0";
    return new Intl.NumberFormat("en-US").format(Number(value));
};

/**
 * Formats a number as Indian Rupees (INR) with currency symbol
 * @param value - The number or string to format
 * @returns Formatted string with INR currency symbol
 */
export const formatCurrencyINR = (value: number | string) => {
    if (value === null || value === undefined || value === "") return "₹0";
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(Number(value));
};
