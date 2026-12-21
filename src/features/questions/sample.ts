/**
 * Original, fictional sample item. It is not a past JAMB question and it is
 * labelled SAMPLE everywhere it appears. Real items live in the database.
 */
export type SampleOption = {
  key: "A" | "B" | "C" | "D";
  text: string;
  correct: boolean;
  why: string;
};

export type SampleQuestion = {
  id: string;
  label: "SAMPLE";
  subject: string;
  topic: string;
  stem: string;
  options: SampleOption[];
  nextStep: string;
};

export const LANDING_SAMPLE: SampleQuestion = {
  id: "sample-landing-1",
  label: "SAMPLE",
  subject: "English",
  topic: "Sentence structure: subject-verb agreement",
  stem: "Choose the option that best completes the sentence: The list of items to be bought ___ on the desk.",
  options: [
    {
      key: "A",
      text: "are",
      correct: false,
      why: "The verb agrees with the head noun \"list\", not with \"items\". \"Items\" sits inside a prepositional phrase.",
    },
    {
      key: "B",
      text: "is",
      correct: true,
      why: "The head noun \"list\" is singular, so the verb is \"is\". The phrase \"of items to be bought\" does not change the subject.",
    },
    {
      key: "C",
      text: "were",
      correct: false,
      why: "The tense is present, and \"were\" is plural past. Two things are wrong here.",
    },
    {
      key: "D",
      text: "have been",
      correct: false,
      why: "A plural auxiliary pair does not fit a singular subject in the present tense.",
    },
  ],
  nextStep:
    "Next revision: find the head noun in ten sentences that start with \"The list of\", \"The box of\", or \"A group of\". Underline the head noun before you pick the verb.",
};
