import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App.jsx';
import {
  PROGRESS_STORAGE_KEY,
  REQUIRED_SIM_LAB_IDS,
  REQUIRED_STORY_SLIDE_IDS,
  REQUIRED_WONDER_IDS,
  awardUniqueXpEvents,
  computeCompletedPhases,
  createInitialProgress,
  validateSavedProgress,
} from '../../src/utils/progressState.js';
import { PRACTICE_WORLDS } from '../../src/data/practiceWorlds/index.js';

describe('Level Completion & Progress State Logic', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('marks newly opened/incomplete phases as active (orange) or incomplete, never green', async () => {
    const user = userEvent.setup();
    render(<App />);

    const wonderBtn = screen.getByRole('button', { name: /2\. Wonder/i });
    const storyBtn = screen.getByRole('button', { name: /3\. Story/i });
    const simBtn = screen.getByRole('button', { name: /4\. Simulations/i });
    const practiceBtn = screen.getByRole('button', { name: /5\. Practice/i });
    const reflectBtn = screen.getByRole('button', { name: /6\. Reflection/i });

    expect(wonderBtn).not.toHaveClass('is-done');
    expect(storyBtn).not.toHaveClass('is-done');

    await user.click(wonderBtn);
    expect(wonderBtn).toHaveClass('is-active');
    expect(wonderBtn).not.toHaveClass('is-done');

    // Navigating via Next / Skip never marks Story or Simulate green
    await user.click(storyBtn);
    expect(storyBtn).toHaveClass('is-active');
    expect(storyBtn).not.toHaveClass('is-done');

    await user.click(screen.getByRole('button', { name: /Skip Story to Simulations/i }));
    expect(storyBtn).not.toHaveClass('is-done');
    expect(simBtn).toHaveClass('is-active');
    expect(simBtn).not.toHaveClass('is-done');

    await user.click(practiceBtn);
    expect(practiceBtn).not.toHaveClass('is-done');
    await user.click(reflectBtn);
    expect(reflectBtn).not.toHaveClass('is-done');
  });

  it('completes Wonder only after all 4 Wonder activities are solved and preserves green on reopen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /2\. Wonder/i }));

    // Activity 1: Put Pip's Morning Steps in Order -> wake, brush, pack, bus
    // Initial: ['bus', 'wake', 'pack', 'brush']
    await user.click(screen.getByRole('button', { name: /Move Wake up and turn on robot eyes up/i }));
    await user.click(screen.getByRole('button', { name: /Move Polish shiny metal teeth up/i }));
    await user.click(screen.getByRole('button', { name: /Move Polish shiny metal teeth up/i }));
    await user.click(screen.getByRole('button', { name: /Move Put Python notebook in backpack up/i }));
    await user.click(screen.getByRole('button', { name: /Check My Order/i }));

    const wonderBtn = screen.getByRole('button', { name: /2\. Wonder/i });
    // Only 1 of 4 solved -> still NOT green
    expect(wonderBtn).not.toHaveClass('is-done');

    // Activity 2
    await user.click(screen.getByRole('button', { name: '2' }));
    await user.click(screen.getByRole('button', { name: /Step 3: Throw the pitcher into outer space/i }));
    await user.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(wonderBtn).not.toHaveClass('is-done');

    // Activity 3
    await user.click(screen.getByRole('button', { name: '3' }));
    await user.click(screen.getByRole('button', { name: /wearing socks OVER its shoes/i }));
    await user.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(wonderBtn).not.toHaveClass('is-done');

    // Activity 4: 3 coded devices (Digital Smartwatch, Tablet Computer, Smart Speaker)
    await user.click(screen.getByRole('button', { name: '4' }));
    await user.click(screen.getByRole('button', { name: /Digital Smartwatch/i }));
    await user.click(screen.getByRole('button', { name: /Tablet Computer/i }));
    await user.click(screen.getByRole('button', { name: /Smart Speaker/i }));

    // Now all 4 are solved -> ONLY Wonder turns green
    expect(wonderBtn).toHaveClass('is-done');
    expect(screen.getByRole('button', { name: /3\. Story/i })).not.toHaveClass('is-done');

    // Navigate away and reopen Wonder -> stays green
    await user.click(screen.getByRole('button', { name: /3\. Story/i }));
    expect(wonderBtn).toHaveClass('is-done');
    await user.click(wonderBtn);
    expect(wonderBtn).toHaveClass('is-done');
  });

  it('completes Reflect only when 3/3 final check passes and persists across refresh', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: /6\. Reflection/i }));
    const reflectBtn = screen.getByRole('button', { name: /6\. Reflection/i });
    expect(reflectBtn).not.toHaveClass('is-done');

    await user.click(screen.getByRole('button', { name: /An algorithm/i }));
    await user.click(screen.getByRole('button', { name: /print\(\)/i }));
    await user.click(screen.getByRole('button', { name: /input\(\)/i }));
    await user.click(screen.getByRole('button', { name: /Check Final Recap/i }));

    expect(reflectBtn).toHaveClass('is-done');

    // Simulate page refresh by unmounting and re-rendering from localStorage
    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: /6\. Reflection/i })).toHaveClass('is-done');
    expect(screen.getByRole('button', { name: /2\. Wonder/i })).not.toHaveClass('is-done');
  });

  it('validates Story, Simulate, Practice completion rules and prevents duplicate XP or tampered storage', () => {
    const state = createInitialProgress();
    expect(computeCompletedPhases(state)).toEqual([]);

    // Story requires all 7 slides + storyCheckPassed
    state.viewedStorySlides = ['story_01', 'story_02'];
    state.storyCheckPassed = true;
    expect(computeCompletedPhases(state)).not.toContain('story');

    state.viewedStorySlides = [
      'story_01',
      'story_02',
      'story_03',
      'story_04',
      'story_05',
      'story_06',
      'story_07',
    ];
    expect(computeCompletedPhases(state)).toContain('story');

    // Simulate requires all 5 stations
    state.completedLabs = REQUIRED_SIM_LAB_IDS.slice(0, 4);
    expect(computeCompletedPhases(state)).not.toContain('simulation');
    state.completedLabs = [...REQUIRED_SIM_LAB_IDS];
    expect(computeCompletedPhases(state)).toContain('simulation');

    // Practice requires all 100 questions across 10 worlds
    for (const world of PRACTICE_WORLDS.slice(0, 9)) {
      state.solvedByWorld[world.id] = world.questions.map((q) => q.id);
    }
    expect(computeCompletedPhases(state)).not.toContain('practice');
    const world10 = PRACTICE_WORLDS[9];
    state.solvedByWorld[world10.id] = world10.questions.map((q) => q.id);
    expect(computeCompletedPhases(state)).toContain('practice');

    // XP deduplication
    const first = awardUniqueXpEvents([], ['wonder:act:wonder_01_sequence']);
    expect(first.addedXp).toBe(25);
    const second = awardUniqueXpEvents(first.xpEvents, ['wonder:act:wonder_01_sequence']);
    expect(second.addedXp).toBe(0);
    expect(second.xp).toBe(25);

    // Tampered localStorage cannot falsely restore Wonder completion without all 4 devices
    const tampered = validateSavedProgress({
      wonderCompletedIds: REQUIRED_WONDER_IDS,
      wonderFoundDeviceIds: ['region_smartwatch'], // only 1 of 4
    });
    expect(computeCompletedPhases(tampered)).not.toContain('wonder');
  });
});
