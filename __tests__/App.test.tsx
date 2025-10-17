import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import MarketplaceScreen from '../app/index';
import { useMarketplace } from '@hooks/useMarketplace';

describe('MarketplaceScreen', () => {
  beforeEach(() => {
    useMarketplace.getState().resetMarketplace();
  });

  it('renders NFT card and action buttons', () => {
    const { getByText, getByPlaceholderText } = render(<MarketplaceScreen />);

    expect(getByText(/Sell \/ List/i)).toBeTruthy();
    expect(getByPlaceholderText(/List price/i)).toBeTruthy();
    expect(getByText(/Open Memory Chat/i)).toBeTruthy();
  });

  it('invokes marketplace buy action', () => {
    const { getByText } = render(<MarketplaceScreen />);
    fireEvent.press(getByText(/Buy for/i));
    expect(useMarketplace.getState().status).toBe('sold');
  });
});
