import type { BloodGroup } from '../types/app';

/**
 * Red-cell donor groups that can be shown for a requested group.
 * This only widens discovery: a hospital / blood bank must still confirm
 * compatibility and eligibility before any transfusion.
 */
export const COMPATIBLE_DONOR_GROUPS: Record<BloodGroup, readonly BloodGroup[]> = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
};

export function compatibleDonorGroups(
  requested: BloodGroup,
  exactOnly = false,
): readonly BloodGroup[] {
  return exactOnly ? [requested] : COMPATIBLE_DONOR_GROUPS[requested];
}

export function isCompatibleDonorGroup(
  requested: BloodGroup,
  donorGroup: BloodGroup,
  exactOnly = false,
): boolean {
  return compatibleDonorGroups(requested, exactOnly).includes(donorGroup);
}
