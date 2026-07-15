import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScoreBar } from './ScoreBar';

describe('ScoreBar', () => {
  it('renders label and numeric value', () => {
    render(<ScoreBar label="Надёжность" value={4} />);
    expect(screen.getByText('Надёжность')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Надёжность: 4 из 5' })).toBeInTheDocument();
  });

  it('supports inverted risk coloring without crashing', () => {
    render(<ScoreBar label="Риск-флаги" value={5} inverted />);
    expect(screen.getByText('Риск-флаги')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('5 означает высокий риск')).toBeInTheDocument();
  });
});
