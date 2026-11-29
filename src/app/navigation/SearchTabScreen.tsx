import { useAppMode } from '../../hooks/useAppMode';
import { AvailabilityScreen } from '../../screens/donor/AvailabilityScreen';
import { DonorResultsScreen } from '../../screens/recipient/DonorResultsScreen';

/**
 * The tab has one stable route name and one stable component. The active mode
 * decides which screen is rendered inside it, so React always unmounts the old
 * screen when the user switches mode. Swapping a navigator's `component` prop
 * at runtime can leave the previous screen mounted.
 */
export function SearchTabScreen() {
  const { mode } = useAppMode();

  return mode === 'donor' ? <AvailabilityScreen /> : <DonorResultsScreen />;
}
