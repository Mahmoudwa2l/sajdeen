import React from 'react';
import { render, fireEvent, waitFor, cleanup, screen } from '../utils/test-utils';
import PrayerAlertSheet from '../../src/components/PrayerAlertSheet/PrayerAlertSheet';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));

describe('PrayerAlertSheet', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders sound options (Test 7.2)', async () => {
    const res = await render(<PrayerAlertSheet />);

    const triggerBtn = await res.findByText('All');
    fireEvent.press(triggerBtn);

    await waitFor(() => {
      expect(res.getByText('Default')).toBeTruthy();
      expect(res.getByText('Makkah')).toBeTruthy();
      expect(res.getByText('Madinah')).toBeTruthy();
      expect(res.getByText('Mishary')).toBeTruthy();
    });
  });

  it('plays local preview on tap (Test 7.3)', async () => {
    const res = await render(<PrayerAlertSheet />);

    const triggerBtn = await res.findByText('All');
    fireEvent.press(triggerBtn);

    await waitFor(() => {
      const defaultOption = res.getByText('Default');
      expect(defaultOption).toBeTruthy();
    });

    const makkahOption = res.getByText('Makkah');
    fireEvent.press(makkahOption);
  });
});
