import lockRedIcon from "../../../assets/images/lockRed.png";

const BlurValue = ({ value, fallback = "-" }) => {
  if (!value) return fallback;

  const isBlur = value === "blur";

  if (isBlur) {
    return (
      <span className="inline-flex max-w-full items-center gap-2">
        <span className="inline-block h-[14px] w-full min-w-[70px] max-w-[130px] rounded bg-gray-300 blur-sm select-none">
          Locked Value
        </span>
        <img src={lockRedIcon} alt="Locked" className="h-3 w-3 shrink-0" />
      </span>
    );
  }

  return <span>{value}</span>;
};

export default BlurValue;