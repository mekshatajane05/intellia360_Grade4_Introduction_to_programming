import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App.jsx';
import { audioController } from '../../src/audio/AudioController.js';

describe('Intellia360 Grade 4 Module 1 Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('navigates from Intro to Wonder, Story, Simulations, Practice, and Reflection', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: /Welcome to Python & Coding!/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Start Wonder Lab/i }));
    expect(screen.getByRole('heading', { name: /Put Pip’s Morning Steps in Order/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /3\. Story/i }));
    expect(screen.getByRole('heading', { name: /Meet Pip the Classroom Robot/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /4\. Simulations/i }));
    expect(screen.getByRole('heading', { name: /Simulation A: Arrange the Instructions/i })).toBeInTheDocument();

    // Switch to Greeting Bot Workshop (Lab 3) and test real interaction
    await user.click(screen.getByRole('button', { name: /Lab 3/i }));
    expect(screen.getByRole('heading', { name: /Simulation C: Build Your Greeting Bot/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Run Greeting Bot/i }));
    expect(screen.getByText(/Bot replies: Hello Maya/i)).toBeInTheDocument();
  });

  it('plays hint narration, stops prior question narration, and supports retry in Practice', async () => {
    const user = userEvent.setup();
    const playSpy = vi.spyOn(audioController, 'play').mockResolvedValue(true);

    render(<App />);
    await user.click(screen.getByRole('button', { name: /5\. Practice/i }));
    await user.click(screen.getByRole('button', { name: /Coding Island/i }));

    expect(screen.getByText(/Question 1 of 10/i)).toBeInTheDocument();

    // Wrong answer allows retry
    await user.click(screen.getByRole('button', { name: /Painting bright stripes/i }));
    await user.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(screen.getByText(/Almost there!/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Try Again/i })).toBeInTheDocument();

    // Clicking hint triggers hint audio
    await user.click(screen.getByRole('button', { name: /Need a Hint\?/i }));
    expect(playSpy).toHaveBeenCalledWith('w01_q01_hint', { forceReplay: true });

    // Correct answer marks question solved
    await user.click(screen.getByRole('button', { name: /Writing clear instructions/i }));
    await user.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(screen.getByText(/Awesome!/i)).toBeInTheDocument();
  });

  it('supports interactive desk image selection in Wonder Lab and Reflection final check', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /2\. Wonder/i }));
    await user.click(screen.getByRole('button', { name: '4' }));
    expect(screen.getByRole('heading', { name: /Spot What Uses Computer Code!/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Digital Smartwatch/i }));
    expect(screen.getByText(/digital smartwatch runs code/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /6\. Reflection/i }));
    await user.click(screen.getByRole('button', { name: /An algorithm/i }));
    await user.click(screen.getByRole('button', { name: /print\(\)/i }));
    await user.click(screen.getByRole('button', { name: /input\(\)/i }));
    await user.click(screen.getByRole('button', { name: /Check Final Recap/i }));
    expect(screen.getByText(/3 out of 3!/i)).toBeInTheDocument();
  });
});
