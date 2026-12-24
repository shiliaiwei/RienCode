// Alternating bends join the centres of each pair of course cards.
const curve = "M0 0 C0 72 100 28 100 100";
export default function CourseRiver() {
  return (
    <svg
      className="course-river"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
    >
      <path d={curve} stroke="#0a696c" strokeWidth="9" />
      <path d={curve} stroke="#00181c" strokeWidth="7" />
      <path d={curve} stroke="#56e7df" strokeWidth="5" strokeDasharray="1 5" />
      <path d={curve} stroke="#68fcf1" strokeWidth="1.5" />
      <path
        className="river-light"
        d={curve}
        stroke="#d6ff78"
        strokeWidth="3"
        pathLength="100"
        strokeDasharray="6 94"
        strokeLinecap="round"
      />
    </svg>
  );
}
