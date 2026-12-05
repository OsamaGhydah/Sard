export type StepHeaderProps = {
  /** Current step (1-based). Omit to render only the title and description, without the step indicator and progress bar. */
  step?: number;
  totalSteps?: number;
  title?: string;
  desc?: string;
};
