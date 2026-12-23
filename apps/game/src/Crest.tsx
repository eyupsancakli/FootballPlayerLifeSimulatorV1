export function Crest({ i = 0 }: { i?: number }) {
  const color =
    [
      "#bcfa39",
      "#ff654b",
      "#ffbc48",
      "#50b2ff",
      "#ba94ff",
      "#f5efff",
      "#55e5d4",
      "#f280ab",
      "#cdd978",
      "#ea8956",
    ][i] ?? "hsl(" + ((i * 137) % 360) + " 78% 68%)";
  return (
    <svg className="crest" aria-hidden="true" viewBox="0 0 80 90">
      <path fill={color} d="M4 10L40 2l36 8v34Q76 70 40 88 4 70 4 44Z" />
      <path fill="#101b20" d="M8 13L40 6l32 7v31Q72 68 40 83 8 68 8 44Z" />
      <path
        fill={color}
        d={
          i
            ? "M15 25l14 10 11-17 11 17 14-10-6 23H21zM22 52h36L40 73z"
            : "M40 11l24 7v22L53 29l-13-5-13 5-11 11V18zM14 46l17-14 9 2 9-2 17 14-9 12-1-12-9 7 5 10-12 12-12-12 5-10-9-7-1 12z"
        }
      />
      <text
        x="40"
        y={i ? 45 : 24}
        fill="#101b20"
        fontFamily="head"
        fontSize="12"
        textAnchor="middle"
      >
        {"FC"}
      </text>
    </svg>
  );
}
