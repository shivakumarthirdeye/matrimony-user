import Button from "../ui/Button";

const StatusMessage = ({ title, message, actionLabel, onAction, tone = "info" }) => {
  const toneClass =
    tone === "error"
      ? "border-red-100 bg-red-50 text-red-700"
      : "border-rose-100 bg-rose-50 text-gray-800";

  return (
    <div className={`mx-auto max-w-xl rounded-lg border px-5 py-5 text-center ${toneClass}`}>
      <h2 className="text-xl font-semibold text-gray-950">{title}</h2>
      {message ? <p className="mt-2 text-sm leading-6">{message}</p> : null}
      {actionLabel ? (
        <Button className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
};

export default StatusMessage;
