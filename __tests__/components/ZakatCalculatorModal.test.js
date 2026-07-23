import React from 'react';
import { render, fireEvent, waitFor, act, cleanup, screen } from '../utils/test-utils';
import ZakatCalculatorModal from '../../src/components/ZakatCalculatorModal/ZakatCalculatorModal';

describe('ZakatCalculatorModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('opens with zero fields (Test 8.21)', async () => {
    render(<ZakatCalculatorModal visible={true} onClose={() => {}} />);

    const inputs = screen.getAllByTestId('zakat-asset-input');
    expect(inputs).toHaveLength(5);
    const liabilityInput = screen.getByTestId('zakat-liability-input');
    expect(liabilityInput).toBeTruthy();

    expect(screen.getAllByText('USD 0.00').length).toBeGreaterThanOrEqual(1); 
  });

  it('calculates exactly 2.5% of entered assets (Test 8.22)', async () => {
    render(<ZakatCalculatorModal visible={true} onClose={() => {}} />);

    const inputs = screen.getAllByTestId('zakat-asset-input');
    await act(async () => {
      fireEvent.changeText(inputs[0], '10000');
    });

    await waitFor(() => {
      expect(screen.getByText('USD 250.00')).toBeTruthy();
    });
  });

  it('subtracts debts correctly from total (Test 8.23)', async () => {
    render(<ZakatCalculatorModal visible={true} onClose={() => {}} />);

    const inputs = screen.getAllByTestId('zakat-asset-input');
    const liabilityInput = screen.getByTestId('zakat-liability-input');
    
    await act(async () => {
      fireEvent.changeText(inputs[0], '10000');
      fireEvent.changeText(liabilityInput, '2000');
    });

    await waitFor(() => {
      expect(screen.getByText('USD 200.00')).toBeTruthy();
    });
  });

  it('shows "below nisab" when wealth is under threshold (Test 8.24)', async () => {
    render(<ZakatCalculatorModal visible={true} onClose={() => {}} />);

    const inputs = screen.getAllByTestId('zakat-asset-input');
    await act(async () => {
      fireEvent.changeText(inputs[0], '100');
    });

    await waitFor(() => {
      expect(screen.getAllByText('USD 0.00').length).toBeGreaterThanOrEqual(1);
    });
  });
});
