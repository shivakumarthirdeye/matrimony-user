const icons = {
  camera: (
    <path d="M5 8h3l1.2-2h5.6L16 8h3v10H5V8Zm7 8.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" />
  ),

  planner: (
    <>
      <rect x="5" y="6" width="14" height="13" rx="2" />
      <path d="M5 10h14M8 4v3m8-3v3" />
      <circle cx="9" cy="14" r="1" fill="currentColor" stroke="none" />
    </>
  ),
};

// PNG icons
// normal = WHITE icon
// active = RED icon
const imageIcons = {
  catering: {
    normal: "/profile-does-not-does/catering.png",
    active: "/profile-does-not-does/catering-red.png",
  },

  beauty: {
    normal: "/profile-does-not-does/beautician.png",
    active: "/profile-does-not-does/beautician-red.png",
  },

  hall: {
    normal: "/profile-does-not-does/marriagehall.png",
    active: "/profile-does-not-does/marriagehall-red.png",
  },

  wedding: {
    normal: "/profile-does-not-does/weddingservices.png",
    active: "/profile-does-not-does/weddingservices-red.png",
  },
};

const VendorIcon = ({
  name = "camera",
  className = "h-6 w-6",
  active = false,
}) => {
  // Render PNG icons
  if (imageIcons[name]) {
    return (
      <img
        src={active ? imageIcons[name].active : imageIcons[name].normal}
        alt={name}
        className={`${className} object-contain`}
      />
    );
  }

  // Render SVG icons
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      {icons[name] || icons.camera}
    </svg>
  );
};

export default VendorIcon;