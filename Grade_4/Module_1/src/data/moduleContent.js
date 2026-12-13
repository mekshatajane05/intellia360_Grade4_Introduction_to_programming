/**
 * Educational Content Data — Intellia360 Grade 4, Module 1
 * Topic: Introduction to Coding, Programming & Python + Greeting Bot
 */

export const INTRO_CONTENT = {
  title: 'Welcome to Python & Coding!',
  subtitle: 'Meet Pip the Robot and learn how computers follow instructions.',
  narrationId: 'intro_01_welcome',
  mascotSpeech:
    'Beep-boop! Hi friend! I am Pip the Robot. Today, we will learn how coding works and build your very own Greeting Bot in Python!',
  objectives: [
    'Discover what coding, programming, and algorithms mean.',
    'Learn why order matters when giving instructions to a computer.',
    'Meet Python and try the print() and input() commands.',
    'Build and test your own friendly Greeting Bot!',
  ],
  realLifeExample: {
    heading: 'Coding in Real Life: Crossing the Street or Making Toast!',
    description:
      'Think of a recipe for buttered toast: Step 1, put bread in the toaster. Step 2, wait until it pops. Step 3, spread butter. If you spread butter BEFORE toasting, you make a sticky mess! Computers also need steps in the right order.',
  },
};

export const WONDER_ACTIVITIES = [
  {
    id: 'wonder_order',
    title: '1. Put Pip’s Morning Steps in Order',
    narrationId: 'wonder_01_sequence',
    prompt: 'Help Pip get ready for school! Arrange these 4 steps from FIRST to LAST.',
    steps: [
      { id: 'wake', label: 'Wake up and turn on robot eyes' },
      { id: 'brush', label: 'Polish shiny metal teeth' },
      { id: 'pack', label: 'Put Python notebook in backpack' },
      { id: 'bus', label: 'Walk out the door to school' },
    ],
    correctOrder: ['wake', 'brush', 'pack', 'bus'],
    successFeedback:
      'Awesome sequencing! Just like an algorithm, every step happened in the exact right order.',
    retryFeedback:
      'Oops! Look closely at what must happen first—can Pip walk out the door before waking up?',
  },
  {
    id: 'wonder_bug',
    title: '2. Spot the Silly Instruction',
    narrationId: 'wonder_02_spot_bug',
    prompt:
      'Maya wrote an instruction list to make lemonade. Which instruction does NOT make sense?',
    options: [
      { id: 'a', label: 'Step 1: Pour cold water into a pitcher.' },
      { id: 'b', label: 'Step 2: Squeeze fresh lemons into the water.' },
      { id: 'c', label: 'Step 3: Throw the pitcher into outer space.' },
      { id: 'd', label: 'Step 4: Stir with a spoon and serve!' },
    ],
    correctOption: 'c',
    successFeedback:
      'Haha, nice catch! Throwing the pitcher into outer space ruins the lemonade. Clear instructions must be realistic and helpful.',
    retryFeedback: 'Try again! Look for the step that would stop anyone from drinking the lemonade.',
  },
  {
    id: 'wonder_predict',
    title: '3. Predict What Happens When Steps Swap!',
    narrationId: 'wonder_03_predict',
    prompt:
      'Suppose a robot follows: Step 1: Put on shoes. Step 2: Put on socks. What will happen?',
    options: [
      { id: 'a', label: 'Everything looks completely normal.' },
      { id: 'b', label: 'The robot ends up wearing socks OVER its shoes!' },
      { id: 'c', label: 'The robot forgets how to walk.' },
    ],
    correctOption: 'b',
    successFeedback:
      'Exactly! Computers follow commands literally in the order you give them—even if the order looks silly!',
    retryFeedback:
      'Remember: computers do Step 1 first and Step 2 second without guessing. Think about where the socks go!',
  },
];

export const STORY_SLIDES = [
  {
    id: 'story_01',
    title: 'Meet Pip the Classroom Robot',
    imageId: 'story_01_meet_pip',
    narrationId: 'story_slide_01',
    badge: 'Slide 1 of 7 • Introduction',
    body: 'Maya and Leo meet Pip, a brand-new helper robot. Pip wants to help the class, but Pip cannot guess what humans mean—Pip needs clear instructions!',
    takeaway: 'Computers and robots are super fast, yet they only do what we tell them.',
  },
  {
    id: 'story_02',
    title: 'What Is Coding?',
    imageId: 'story_02_what_is_coding',
    narrationId: 'story_slide_02',
    badge: 'Slide 2 of 7 • Coding & Programming',
    body: 'Coding means writing clear instructions that a computer can understand. When we put several instructions together to solve a task, we call that programming!',
    takeaway: 'Coding = writing instructions. Programming = building a full plan of instructions.',
  },
  {
    id: 'story_03',
    title: 'Algorithms: Step Order Matters!',
    imageId: 'story_03_cereal_algorithm',
    narrationId: 'story_slide_03',
    badge: 'Slide 3 of 7 • Algorithms',
    body: 'Maya asked Pip to pour cereal and milk—but forgot to tell Pip to put the bowl down first! An algorithm is a step-by-step recipe where the order matters.',
    takeaway: 'An algorithm is a clear, step-by-step set of instructions in the right order.',
  },
  {
    id: 'story_04',
    title: 'Why Programming Languages Exist',
    imageId: 'story_04_languages',
    narrationId: 'story_slide_04',
    badge: 'Slide 4 of 7 • Languages',
    body: 'People speak languages like English, Spanish, or Hindi. Computers need special programming languages so every word and symbol means one exact thing.',
    takeaway: 'A programming language lets humans and computers share exact instructions.',
  },
  {
    id: 'story_05',
    title: 'Hello, Python!',
    imageId: 'story_05_meet_python',
    narrationId: 'story_slide_05',
    badge: 'Slide 5 of 7 • Meet Python',
    body: 'Python is one of the friendliest programming languages in the world! Its commands look a lot like everyday English, making it great for beginners and real engineers.',
    takeaway: 'Python is a readable, beginner-friendly programming language.',
  },
  {
    id: 'story_06',
    title: 'Pip Speaks with print()',
    imageId: 'story_06_pip_print',
    narrationId: 'story_slide_06',
    badge: 'Slide 6 of 7 • print()',
    body: 'Want Pip to show a message on screen? Use Python’s print() command! Whatever words you put inside quotes between the parentheses appear right on the screen.',
    codeExample: 'print("Hello, friends!")',
    takeaway: 'print("...") displays text on the screen.',
  },
  {
    id: 'story_07',
    title: 'Pip Listens with input()',
    imageId: 'story_07_pip_input',
    narrationId: 'story_slide_07',
    badge: 'Slide 7 of 7 • input()',
    body: 'What if Pip wants to ask YOUR name? Python’s input() command asks a question, waits for your answer, and remembers it so Pip can greet you personally!',
    codeExample: 'name = input("What is your name?")\nprint("Hello", name)',
    takeaway: 'input("...") asks the user a question and saves their answer.',
  },
];

export const SIMULATION_LABS = [
  {
    id: 'sim_explorer',
    stationNumber: '01',
    shortTitle: 'Code Explorer',
    description: 'Explore Python commands with Pip',
    title: 'Station 1: Code Explorer',
    subtitle: 'Click Python command cards to learn what they mean, listen to Pip, and try running them!',
    narrationId: 'sim_lab2_intro',
  },
  {
    id: 'sim_builder',
    stationNumber: '02',
    shortTitle: 'Code Builder',
    description: 'Drag & drop Python blocks',
    title: 'Station 2: Drag & Drop Code Builder',
    subtitle: 'Drag Python instruction blocks into your workspace, rearrange them, and run your program!',
    narrationId: 'sim_lab1_intro',
  },
  {
    id: 'sim_predict',
    stationNumber: '03',
    shortTitle: 'Predict Output',
    description: 'Guess what the screen shows',
    title: 'Station 3: Predict the Output',
    subtitle: 'Read each mini Python program and predict what the computer screen will display!',
    narrationId: 'sim_lab2_intro',
  },
  {
    id: 'sim_debug',
    stationNumber: '04',
    shortTitle: 'Debugging Lab',
    description: 'Find & fix code bugs',
    title: 'Station 4: Debugging Lab',
    subtitle: 'Spot the mistake in broken Python programs, pick the fix, and watch them run!',
    narrationId: 'sim_lab1_intro',
  },
  {
    id: 'sim_bot',
    stationNumber: '05',
    shortTitle: 'Greeting Bot',
    description: 'Build your own robot project',
    title: 'Station 5: Greeting Bot Studio',
    subtitle: 'Combine print(), input(), and a variable to build your personalised Greeting Bot!',
    narrationId: 'sim_lab3_intro',
  },
];

export const REFLECTION_CHECK = [
  {
    id: 'ref_q1',
    prompt: 'What do we call a step-by-step recipe of instructions for a computer?',
    options: [
      { id: 'a', label: 'An algorithm' },
      { id: 'b', label: 'A backpack' },
      { id: 'c', label: 'A paintbrush' },
    ],
    correct: 'a',
  },
  {
    id: 'ref_q2',
    prompt: 'Which Python command shows a message on the screen?',
    options: [
      { id: 'a', label: 'listen()' },
      { id: 'b', label: 'print()' },
      { id: 'c', label: 'sleep()' },
    ],
    correct: 'b',
  },
  {
    id: 'ref_q3',
    prompt: 'Which Python command asks the user to type an answer?',
    options: [
      { id: 'a', label: 'input()' },
      { id: 'b', label: 'draw()' },
      { id: 'c', label: 'jump()' },
    ],
    correct: 'a',
  },
];
