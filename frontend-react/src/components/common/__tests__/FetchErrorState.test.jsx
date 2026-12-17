// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import FetchErrorState from '../FetchErrorState.jsx';

afterEach(cleanup);

describe('FetchErrorState', () => {
  it('displays error message and triggers retry callback on click', () => {
    const onRetry = vi.fn();
    render(
      <FetchErrorState
        title="Could not load clinics"
        message="Backend timed out"
        onRetry={onRetry}
      />
    );

    expect(screen.getByText('Could not load clinics')).toBeTruthy();
    expect(screen.getByText('Backend timed out')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
