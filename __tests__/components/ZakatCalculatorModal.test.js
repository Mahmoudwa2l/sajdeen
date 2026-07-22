import React from 'react';
import { render, fireEvent, waitFor, act, cleanup } from '../utils/test-utils';
import ZakatCalculatorModal from '../../src/components/ZakatCalculatorModal/ZakatCalculatorModal';

describe('ZakatCalculatorModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('opens with zero fields (Test 8.21)', async () => {
    const { getAllByTestId, getByTestId, getAllByText } = render(<ZakatCalculatorModal visible={true} onClose={() => {}} />);

    // Should find 5 asset inputs
    const inputs = getAllByTestId('zakat-asset-input');
    expect(inputs).toHaveLength(5);
    const liabilityInput = getByTestId('zakat-liability-input');
    expect(liabilityInput).toBeTruthy();

    // Initial state should show 0.00 for everything in result section
    expect(getAllByText('USD 0.00').length).toBeGreaterThanOrEqual(1); 
  });

  it('calculates exactly 2.5% of entered assets (Test 8.22)', async () => {
    const { getAllByTestId, getByText } = render(<ZakatCalculatorModal visible={true} onClose={() => {}} />);

    const inputs = getAllByTestId('zakat-asset-input');
    // inputs[0] is cash
    await act(async () => {
      fireEvent.changeText(inputs[0], '10000');
    });
    // NISAB is approx 673, so 10000 is above nisab
    // Zakat should be 250.00
    await waitFor(() => {
      expect(getByText('USD 250.00')).toBeTruthy();
    });
  });

  it('subtracts debts correctly from total (Test 8.23)', async () => {
    const { getAllByTestId, getByTestId, getByText } = render(<ZakatCalculatorModal visible={true} onClose={() => {}} />);

    const inputs = getAllByTestId('zakat-asset-input');
    const liabilityInput = getByTestId('zakat-liability-input');
    
    await act(async () => {
      fireEvent.changeText(inputs[0], '10000'); // Cash
      fireEvent.changeText(liabilityInput, '2000');  // Debts
    });
    
    // Zakatable wealth = 8000
    // Zakat = 8000 * 0.025 = 200.00
    await waitFor(() => {
      expect(getByText('USD 200.00')).toBeTruthy();
    });
  });

  it('shows "below nisab" when wealth is under threshold (Test 8.24)', async () => {
    const { getAllByTestId, getAllByText } = render(<ZakatCalculatorModal visible={true} onClose={() => {}} />);

    const inputs = getAllByTestId('zakat-asset-input');
    await act(async () => {
      fireEvent.changeText(inputs[0], '100'); // 100 is below Nisab
    });

    await waitFor(() => {
      expect(getAllByText('USD 100.00').length).toBeGreaterThanOrEqual(1);
      expect(getAllByText('USD 0.00').length).toBeGreaterThanOrEqual(1);
    });
  });
});
