export default function Seal({ type = "heart", size = 34, color = "#fff" }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none" };

  if (type === "ring") {
    return (
      <svg {...common} aria-hidden="true">
        <circle cx="12" cy="14" r="6" stroke={color} strokeWidth="1.6" />
        <path
          d="M9 8.5L12 3l3 5.5"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="14" r="1.4" fill={color} />
      </svg>
    );
  }

  if (type === "spark") {
    return (
      <svg {...common} aria-hidden="true">
        <path
          d="M12 3l1.8 5.6L19 10.4l-5.2 1.8L12 18l-1.8-5.8L5 10.4l5.2-1.8L12 3z"
          fill={color}
        />
      </svg>
    );
  }

  // heart (default)
  return (
    <svg {...common} aria-hidden="true">
      <path
        d="M12 20s-7.2-4.5-9.8-9C.6 8 1.8 4.7 5 3.9c2-.5 3.8.4 5 2.1 1.2-1.7 3-2.6 5-2.1 3.2.8 4.4 4.1 2.8 7.1-2.6 4.5-9.8 9-9.8 9z"
        stroke={color}
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  );
}
