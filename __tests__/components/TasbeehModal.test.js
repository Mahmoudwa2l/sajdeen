import React from 'react';
import { render, fireEvent, waitFor, cleanup } from '../utils/test-utils';
import TasbeehModal from '../../src/components/TasbeehModal/TasbeehModal';

describe('TasbeehModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders counter at 0 initially (Test 8.7)', async () => {
    const { getAllByText, getByText } = render(<TasbeehModal visible={true} onClose={() => {}} />);

    // Match either Western '0' or Arabic '٠'
    const zeroes = getAllByText(/0|٠/);
    expect(zeroes.length).toBeGreaterThanOrEqual(1);
    
    // Default dhikr target is 33 or ۳۳
    expect(getByText(/33|۳۳/)).toBeTruthy();
  });

  it('increments counter on tap (Test 8.8)', async () => {
    const { getByTestId, getAllByText } = render(<TasbeehModal visible={true} onClose={() => {}} />);

    const pressArea = getByTestId('tasbeeh-press-area');
    fireEvent.press(pressArea);
    
    // Now counter should be 1 or ١
    await waitFor(() => {
      const ones = getAllByText(/1|١/);
      expect(ones.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('reset button clears counter (Test 8.13)', async () => {
    const { getByTestId, getByText, getAllByText } = render(<TasbeehModal visible={true} onClose={() => {}} />);

    const pressArea = getByTestId('tasbeeh-press-area');
    fireEvent.press(pressArea);
    
    await waitFor(() => {
      const ones = getAllByText(/1|١/);
      expect(ones.length).toBeGreaterThanOrEqual(1);
    });

    const resetButton = getByText(/Reset|إعادة/i);
    fireEvent.press(resetButton);

    await waitFor(() => {
      const zeroes = getAllByText(/0|٠/);
      expect(zeroes.length).toBeGreaterThanOrEqual(1);
    });
  });
});
