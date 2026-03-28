import { sanitizeAndValidateJoke } from "../src/lib/joke-validator.js";

interface TestCase {
  name: string;
  input: string;
  previousJoke?: string;
  expectedValid: boolean;
  expectedJoke?: string;
}

const testCases: TestCase[] = [
  {
    name: "rejects chopped opening fragments",
    input:
      "deck, they automated every business problem into a more complex one, which means more expensive slots.",
    expectedValid: false,
  },
  {
    name: "salvages dangling quote into a usable one-liner",
    input:
      "Startup says AI will boost productivity by 5%, but employees complain \"it's all just noise.",
    expectedValid: true,
    expectedJoke:
      "Startup says AI will boost productivity by 5%, but employees complain it's all just noise.",
  },
  {
    name: "rejects story-like setup fragments",
    input:
      "Now, here's how the busy work went down: - Big tech CEO announced, \"Magic.",
    expectedValid: false,
  },
  {
    name: "rejects answer-style jokes",
    input:
      "Because the AI roadmap was cheaper than admitting nobody had a plan.",
    expectedValid: false,
  },
  {
    name: "rejects direct repeats",
    input:
      "The board replaced strategy with an AI roadmap, which was efficient because neither one needed to work.",
    previousJoke:
      "The board replaced strategy with an AI roadmap, which was efficient because neither one needed to work.",
    expectedValid: false,
  },
  {
    name: "accepts a clean standalone joke",
    input:
      "Management replaced the backlog with an AI strategy, which was brave for a company that still can't deploy a button.",
    expectedValid: true,
    expectedJoke:
      "Management replaced the backlog with an AI strategy, which was brave for a company that still can't deploy a button.",
  },
  {
    name: "accepts vibecoding mockery",
    input:
      "Management replaced discovery with vibe coding, so now the prototype and the excuse ship together.",
    expectedValid: true,
    expectedJoke:
      "Management replaced discovery with vibe coding, so now the prototype and the excuse ship together.",
  },
];

let passedCount = 0;

for (const testCase of testCases) {
  const result = sanitizeAndValidateJoke(
    testCase.input,
    testCase.previousJoke ?? "",
  );

  assert(
    result.valid === testCase.expectedValid,
    `${testCase.name}: expected valid=${String(testCase.expectedValid)}, received valid=${String(result.valid)} with reasons ${result.reasons.join(", ")}`,
  );

  if (testCase.expectedJoke !== undefined) {
    assert(
      result.joke === testCase.expectedJoke,
      `${testCase.name}: expected joke "${testCase.expectedJoke}", received "${result.joke}"`,
    );
  }

  passedCount += 1;
}

console.log(`joke-validator tests passed: ${passedCount}/${testCases.length}`);

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}
