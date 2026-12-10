import React from 'react';
import { View } from 'react-native';
import { render, cleanup } from '../utils/test-utils';

jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    WebView: (props) => React.createElement(View, props),
  };
});

import QiblaModal from '../../src/components/QiblaModal/QiblaModal';

describe('QiblaModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders QiblaModal without crashing', async () => {
    const res = await render(<QiblaModal visible={true} onClose={() => {}} />);
    expect(res).toBeTruthy();
  });
});
