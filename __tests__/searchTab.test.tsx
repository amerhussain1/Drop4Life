import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../src/hooks/useAppMode', () => ({ useAppMode: jest.fn() }));
jest.mock('../src/screens/donor/AvailabilityScreen', () => ({ AvailabilityScreen: () => null }));
jest.mock('../src/screens/recipient/DonorResultsScreen', () => ({ DonorResultsScreen: () => null }));

import { useAppMode } from '../src/hooks/useAppMode';
import { AvailabilityScreen } from '../src/screens/donor/AvailabilityScreen';
import { DonorResultsScreen } from '../src/screens/recipient/DonorResultsScreen';
import { SearchTabScreen } from '../src/app/navigation/SearchTabScreen';

const mockedUseAppMode = useAppMode as jest.Mock;

function renderTab() {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<SearchTabScreen />);
  });
  return renderer;
}

test('donor mode renders the availability screen, not donor search', () => {
  mockedUseAppMode.mockReturnValue({ mode: 'donor' });
  const renderer = renderTab();
  expect(renderer.root.findAllByType(AvailabilityScreen)).toHaveLength(1);
  expect(renderer.root.findAllByType(DonorResultsScreen)).toHaveLength(0);
});

test('recipient mode renders donor search, not availability', () => {
  mockedUseAppMode.mockReturnValue({ mode: 'recipient' });
  const renderer = renderTab();
  expect(renderer.root.findAllByType(DonorResultsScreen)).toHaveLength(1);
  expect(renderer.root.findAllByType(AvailabilityScreen)).toHaveLength(0);
});
