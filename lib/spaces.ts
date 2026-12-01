export interface Space {
  id: number;
  number: string;
  price: number;
  status: 'available' | 'claimed';
  owner_name?: string | null;
  owner_link?: string | null;
  owner_description?: string | null;
  owner_icon?: string | null;
  claimed_at?: string | null;
}

/**
 * Calculate the price for a given space number
 * Formula: $5 + (spaceNumber - 1) * $5
 */
export function calculatePrice(spaceNumber: number): number {
  return 5 + (spaceNumber - 1) * 5;
}

/**
 * Format space number with leading zeros (001-100)
 */
export function formatSpaceNumber(spaceNumber: number): string {
  return spaceNumber.toString().padStart(3, '0');
}

/**
 * Get the next available space
 */
export function getNextAvailableSpace(spaces: Space[]): Space | null {
  return spaces.find(space => space.status === 'available') || null;
}

/**
 * Calculate total value of all claimed spaces
 */
export function calculateTotalValue(spaces: Space[]): number {
  return spaces
    .filter(space => space.status === 'claimed')
    .reduce((sum, space) => sum + space.price, 0);
}

/**
 * Get statistics about the grid
 */
export function getGridStats(spaces: Space[]) {
  const claimed = spaces.filter(s => s.status === 'claimed').length;
  const available = spaces.filter(s => s.status === 'available').length;
  const nextSpace = getNextAvailableSpace(spaces);
  const totalValue = calculateTotalValue(spaces);

  return {
    claimed,
    available,
    nextSpace,
    totalValue,
    percentageClaimed: (claimed / spaces.length) * 100
  };
}
