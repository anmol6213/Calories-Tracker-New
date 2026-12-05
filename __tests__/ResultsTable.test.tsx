import { render } from '@testing-library/react-native';
import React from 'react';
import ResultsTable from '../components/ResultsTable';

describe('ResultsTable', () => {
  it('shows each item, quantity, notes and the total', () => {
    const { getByText } = render(
      <ResultsTable items={[{ name: 'Dal', quantity: '1 bowl', calories: 180 }, { name: 'Rice', calories: 210 }]} totalCalories={390} notes="Oil content is a guess." />,
    );
    expect(getByText('Dal')).toBeTruthy();
    expect(getByText('1 bowl')).toBeTruthy();
    expect(getByText('180 kcal')).toBeTruthy();
    expect(getByText('390 kcal')).toBeTruthy();
    expect(getByText('Oil content is a guess.')).toBeTruthy();
  });
});
