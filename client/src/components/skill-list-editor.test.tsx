import { type SkillOffered } from '@skillder/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SkillListEditor } from './skill-list-editor';

const REACT_SKILL: SkillOffered = { name: 'React', category: 'tech', proficiency: 'expert' };

describe('SkillListEditor', () => {
  it('renders existing chips and removes one on demand', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SkillListEditor mode="offered" skills={[REACT_SKILL]} onChange={onChange} />);

    expect(screen.getByText('React')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove React' }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('adds a valid skill through the add-row', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SkillListEditor mode="offered" skills={[]} onChange={onChange} />);

    await user.type(screen.getByLabelText('Skill name'), 'Watercolour');
    await user.selectOptions(screen.getByLabelText('Category'), 'creative');
    await user.selectOptions(screen.getByLabelText('Proficiency'), 'advanced');
    await user.click(screen.getByRole('button', { name: /add skill/i }));

    expect(onChange).toHaveBeenCalledWith([
      { name: 'Watercolour', category: 'creative', proficiency: 'advanced' },
    ]);
  });

  it('rejects a too-short name with the shared-schema message', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SkillListEditor mode="offered" skills={[]} onChange={onChange} />);

    await user.type(screen.getByLabelText('Skill name'), 'R');
    await user.click(screen.getByRole('button', { name: /add skill/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Skill name is too short');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('blocks case-insensitive duplicates', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SkillListEditor mode="offered" skills={[REACT_SKILL]} onChange={onChange} />);

    await user.type(screen.getByLabelText('Skill name'), 'react');
    await user.click(screen.getByRole('button', { name: /add skill/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('You already added that skill');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('hides the proficiency select in wanted mode', () => {
    render(<SkillListEditor mode="wanted" skills={[]} onChange={vi.fn()} />);

    expect(screen.queryByLabelText('Proficiency')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
  });
});
