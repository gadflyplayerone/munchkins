import React from 'react';

export const Link = ({ children }: { children: React.ReactNode }) => <>{children}</>;

export const Stack = {
  Screen: () => null,
};

export const useLocalSearchParams = jest.fn(() => ({}));
