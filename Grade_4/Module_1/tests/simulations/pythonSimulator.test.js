import { describe, expect, it } from 'vitest';
import { runEducationalPython } from '../../src/utils/pythonSimulator.js';

describe('Educational Python Simulator (Module 1)', () => {
  it('runs print() with double or single quotes', () => {
    const res = runEducationalPython('print("Hello Pip!")\nprint(\'Ready!\')');
    expect(res.ok).toBe(true);
    expect(res.outputs).toEqual(['Hello Pip!', 'Ready!']);
  });

  it('runs a 2-line Greeting Bot with input() and print()', () => {
    const res = runEducationalPython(
      'name = input("What is your name?")\nprint("Hello", name)',
      { userInput: 'Asha' }
    );
    expect(res.ok).toBe(true);
    expect(res.promptAsked).toBe('What is your name?');
    expect(res.outputs).toEqual(['Hello Asha']);
  });

  it('supports string concatenation in Greeting Bot', () => {
    const res = runEducationalPython(
      'name = input("Your name?")\nprint("Hi " + name)',
      { userInput: 'Leo' }
    );
    expect(res.ok).toBe(true);
    expect(res.outputs).toEqual(['Hi Leo']);
  });

  it('supports simple variables, numbers, and comments safely', () => {
    const res = runEducationalPython('# Comment line\nrobot = "Pip"\nprint("Hi", robot)\nprint(5 + 3)');
    expect(res.ok).toBe(true);
    expect(res.outputs).toEqual(['Hi Pip', '8']);
  });

  it('returns child-friendly errors for common beginner mistakes', () => {
    expect(runEducationalPython('Print("Hi")').ok).toBe(false);
    expect(runEducationalPython('print(Hello)').ok).toBe(false);
    expect(runEducationalPython('print("Hi"').ok).toBe(false);
    expect(
      runEducationalPython('name = input("Name?")\nprint("Hi", name)', { userInput: '' }).ok
    ).toBe(false);
  });
});
