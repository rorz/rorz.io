import posthog from "posthog-js";

const trackQuestion = (question: string) => {
  posthog.capture("jevball_question_asked", {
    question: question.trim(),
  });
};

export { trackQuestion };
