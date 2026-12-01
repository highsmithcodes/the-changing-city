export function normalizeAddress(address: string): string {
    return address
        .toUpperCase()
        .replace(/\bSTREET\b/g, "ST")
        .replace(/\bAVENUE\b/g, "AVE")
        .replace(/\bBOULEVARD\b/g, "BLVD")
        .replace(/\bROAD\b/g, "RD")
        .replace(/\bDRIVE\b/g, "DR")
        .replace(/\bEAST\b/g, "E")
        .replace(/\bWEST\b/g, "W")
        .replace(/\bNORTH\b/g, "N")
        .replace(/\bSOUTH\b/g, "S")
        .replace(/[^A-Z0-9]/g, "");
}
