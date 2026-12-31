const SuccessModal = ({ open, message }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4">
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-lg bg-white px-8 py-9 text-center shadow-2xl">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border-2 border-green-500 text-sm font-bold text-green-600">
          OK
        </div>
        <p className="mt-5 text-xl font-semibold text-gray-950">{message}</p>
      </div>
    </div>
  );
};

export default SuccessModal;
