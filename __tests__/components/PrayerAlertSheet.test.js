import React from 'react';
import { render, fireEvent, waitFor } from '../utils/test-utils';
import PrayerAlertSheet from '../../src/components/PrayerAlertSheet/PrayerAlertSheet';
import { createAudioPlayer } from 'expo-audio';

// Mock AsyncStorage used in the component
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));

describe('PrayerAlertSheet', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders sound options (Test 7.2)', async () => {
    const { findByText, getByText } = render(
      <PrayerAlertSheet />
    );

    // The sheet starts closed, but trigger button is visible.
    const triggerBtn = await findByText('All');
    fireEvent.press(triggerBtn);

    // Check if the sounds are listed
    await waitFor(() => {
      expect(getByText('Default')).toBeTruthy();
      expect(getByText('Makkah')).toBeTruthy();
      expect(getByText('Madinah')).toBeTruthy();
      expect(getByText('Mishary')).toBeTruthy();
    });
  });

  it('plays local preview on tap (Test 7.3)', async () => {
    const { findByText, getByText } = render(
      <PrayerAlertSheet />
    );

    const triggerBtn = await findByText('All');
    fireEvent.press(triggerBtn);

    await waitFor(() => {
      expect(getByText('Makkah')).toBeTruthy();
    });

    const makkahBtn = getByText('Makkah');
    fireEvent.press(makkahBtn);

    // audio module should have play called
    await waitFor(() => {
      expect(createAudioPlayer).toHaveBeenCalled();
    });
  });
});
