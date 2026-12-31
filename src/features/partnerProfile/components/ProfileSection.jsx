// One step of the View Profile timeline: an outlined icon circle beside the
// heading, and a vertical line down the left of the section's fields that
// joins it to the next section's circle. Sections must sit directly one after
// another; `last` stops the line at the end of the final section's fields.
const ProfileSection = ({ title, icon: Icon, children, singleColumnMobile = false, last = false }) => {
  return (
    <section>
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-gray-300 bg-white text-rose-600 sm:h-12 sm:w-12">
          {Icon ? <Icon className="h-5 w-5" aria-hidden="true" /> : null}
        </span>
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      </div>
      <div
        className={`ml-[19px] border-l-2 border-gray-300 pl-5 pt-5 sm:ml-[23px] sm:pl-10 ${
          last ? "pb-2" : "pb-10"
        }`}
      >
        <div
          className={`grid gap-x-4 gap-y-6 sm:gap-x-10 md:gap-x-16 md:gap-y-7 ${
            singleColumnMobile ? "grid-cols-1" : "grid-cols-2"
          } md:grid-cols-3`}
        >
          {children}
        </div>
      </div>
    </section>
  );
};

export default ProfileSection;
