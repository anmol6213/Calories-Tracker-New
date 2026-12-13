import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import ResultCard from '../components/ResultCard';

const result = {
  isFood: true,
  totalCalories: 400,
  items: [
    { name: 'Dal', quantity: '1 bowl', calories: 200, proteinG: 10, carbsG: 20, fatG: 6 },
    { name: 'Rice', calories: 200 },
  ],
};

describe('ResultCard', () => {
  it('shows the total and updates it when the portion changes', () => {
    const { getByText, getAllByText } = render(<ResultCard result={result} saved={false} onSave={jest.fn()} onReset={jest.fn()} />);
    expect(getAllByText('400 kcal').length).toBeGreaterThan(0);
    fireEvent.press(getByText('½×'));
    expect(getAllByText('200 kcal').length).toBeGreaterThan(0);
  });

  it('saves the scaled items with the chosen meal', () => {
    const onSave = jest.fn();
    const { getByText } = render(<ResultCard result={result} saved={false} onSave={onSave} onReset={jest.fn()} />);
    fireEvent.press(getByText('2×'));
    fireEvent.press(getByText('Dinner'));
    fireEvent.press(getByText('Save to today'));
    expect(onSave).toHaveBeenCalledTimes(1);
    const [items, total, meal] = onSave.mock.calls[0];
    expect(total).toBe(800);
    expect(items[0].calories).toBe(400);
    expect(meal).toBe('dinner');
  });

  it('lets the user correct the dish and sends the hint', () => {
    const onRefine = jest.fn();
    const { getByText, getByLabelText } = render(<ResultCard result={result} saved={false} onSave={jest.fn()} onReset={jest.fn()} onRefine={onRefine} />);
    fireEvent.press(getByText('Not right? Tell me what it is'));
    fireEvent.changeText(getByLabelText('What is this dish?'), '  sponge gourd bhaji ');
    fireEvent.press(getByText('Re-analyze'));
    expect(onRefine).toHaveBeenCalledWith('sponge gourd bhaji');
  });

  it('disables saving once saved', () => {
    const onSave = jest.fn();
    const { getByText } = render(<ResultCard result={result} saved onSave={onSave} onReset={jest.fn()} />);
    fireEvent.press(getByText('Saved to today'));
    expect(onSave).not.toHaveBeenCalled();
  });
});
