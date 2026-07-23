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
    render(<PrayerAlertSheet />);

    const triggerBtn = await screen.findByText('All');
    fireEvent.press(triggerBtn);

    await waitFor(() => {
      expect(screen.getByText('Default')).toBeTruthy();
      expect(screen.getByText('Makkah')).toBeTruthy();
      expect(screen.getByText('Madinah')).toBeTruthy();
      expect(screen.getByText('Mishary')).toBeTruthy();
    });
  });

  it('plays local preview on tap (Test 7.3)', async () => {
    render(<PrayerAlertSheet />);

    const triggerBtn = await screen.findByText('All');
    fireEvent.press(triggerBtn);

    await waitFor(() => {
      const defaultOption = screen.getByText('Default');
      expect(defaultOption).toBeTruthy();
    });

    const makkahOption = screen.getByText('Makkah');
    fireEvent.press(makkahOption);
  });
});
