import React from 'react';
import { render, fireEvent, waitFor, cleanup, screen } from '../utils/test-utils';
import TasbeehModal from '../../src/components/TasbeehModal/TasbeehModal';

describe('TasbeehModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders counter at 0 initially (Test 8.7)', async () => {
    render(<TasbeehModal visible={true} onClose={() => {}} />);

    const zeroes = screen.getAllByText(/0|٠/);
    expect(zeroes.length).toBeGreaterThanOrEqual(1);
    
    expect(screen.getByText(/33|۳۳/)).toBeTruthy();
  });

  it('increments counter on tap (Test 8.8)', async () => {
    render(<TasbeehModal visible={true} onClose={() => {}} />);

    const pressArea = screen.getByTestId('tasbeeh-press-area');
    fireEvent.press(pressArea);
    
    await waitFor(() => {
      const ones = screen.getAllByText(/1|١/);
      expect(ones.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('reset button clears counter (Test 8.13)', async () => {
    render(<TasbeehModal visible={true} onClose={() => {}} />);

    const pressArea = screen.getByTestId('tasbeeh-press-area');
    fireEvent.press(pressArea);
    
    await waitFor(() => {
      const ones = screen.getAllByText(/1|١/);
      expect(ones.length).toBeGreaterThanOrEqual(1);
    });

    const resetButton = screen.getByText(/Reset|إعادة/i);
    fireEvent.press(resetButton);

    await waitFor(() => {
      const zeroes = screen.getAllByText(/0|٠/);
      expect(zeroes.length).toBeGreaterThanOrEqual(1);
    });
  });
});
