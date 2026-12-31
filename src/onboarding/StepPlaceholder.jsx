import StatusMessage from "../components/ui/StatusMessage";

const StepPlaceholder = ({ step }) => {
  return (
    <StatusMessage
      title={`${step.title} is ready`}
      message="The onboarding shell has resumed you to the correct server-driven step. The detailed form for this step will be connected in the next phase."
    />
  );
};

export default StepPlaceholder;
