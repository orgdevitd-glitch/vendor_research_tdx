import type { FormEvent } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TagInput } from './TagInput';

describe('TagInput', () => {
  it('creates a tag on Enter without submitting a parent form', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());

    render(
      <form onSubmit={onSubmit}>
        <TagInput value={[]} onChange={onChange} />
        <button type="submit">Send</button>
      </form>,
    );

    const input = screen.getByPlaceholderText('Введите и нажмите Enter');
    await user.type(input, 'SaaS{Enter}');

    expect(onChange).toHaveBeenCalledWith(['SaaS']);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('removes a tag via button', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<TagInput value={['One']} onChange={onChange} />);
    await user.click(screen.getByLabelText('Удалить One'));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
