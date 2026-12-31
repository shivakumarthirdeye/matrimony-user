const EditSection = ({ title, note, children }) => {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold text-gray-950">{title}</h2>
      {note && <p className="mt-1 text-xs font-medium text-gray-500">{note}</p>}
      <div className="mt-5 grid gap-5 md:grid-cols-2">{children}</div>
    </section>
  );
};

export default EditSection;
