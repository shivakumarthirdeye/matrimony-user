// layouts/MatrimonyLayout.jsx

import pattern from "@/assets/pattern.png";

const MatrimonyLayout = ({
  children,
}) => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-white">

      {/* Left Pattern */}
      <img
        src={pattern}
        alt=""
        className="
          pointer-events-none
          absolute
          left-0
          top-1/2
          w-[220px]
          -translate-y-1/2
          opacity-15
        "
      />

      {/* Right Pattern */}
      <img
        src={pattern}
        alt=""
        className="
          pointer-events-none
          absolute
          right-0
          top-1/2
          w-[220px]
          -translate-y-1/2
          scale-x-[-1]
          opacity-15
        "
      />

      {/* Content */}
      <div
        className="
          relative
          z-10
          flex
          min-h-screen
          justify-center
        "
      >
        {children}
      </div>
    </div>
  );
};

export default MatrimonyLayout;