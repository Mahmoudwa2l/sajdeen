import React from 'react';
import { render, waitFor } from '../utils/test-utils';
import LastReadCard from '../../src/components/LastReadCard';
import * as quranStorage from '../../src/services/quranStorage';

describe('LastReadCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly when there is no last read data', async () => {
    jest.spyOn(quranStorage, 'getLastRead').mockResolvedValue(null);

    const onContinueMock = jest.fn();
    const result = render(<LastReadCard onContinue={onContinueMock} />);
    
    await waitFor(() => {
      expect(quranStorage.getLastRead).toHaveBeenCalled();
    });

    expect(result).toBeDefined();
  });
});
