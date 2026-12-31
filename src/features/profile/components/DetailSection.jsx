import DetailBlock from "./DetailBlock";

const DetailSection = ({ title, items, columns = "grid-cols-2 md:grid-cols-3" }) => {
  return (
    <section className="mt-14">
      <h2 className="text-2xl font-bold text-gray-950">{title}</h2>
<div className={`mt-8 grid min-w-0 grid-cols-2 gap-x-6 gap-y-8 md:gap-x-20 ${columns}`}>
        {items?.map((item, index) => (
          <DetailBlock key={`${item.label}-${index}`} {...item} />
        ))}
      </div>
    </section>
  );
};

export default DetailSection;
