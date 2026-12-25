import "./standings.css";

// Stable loading page: 10 skeleton rows, rank numbers shown at once,
// same height as real rows so nothing jumps when data arrives.
export default function Loading() {
  return (
    <div className="public-profile standings-page">
      <main className="standings">
        <header className="stand-title">
          <h1>Leaderboard</h1>
        </header>
        <section className="stand-table" aria-label="Loading rankings">
          <div className="stand-row stand-columns" aria-hidden="true">
            <span>Rank</span>
            <span>Developer</span>
            <span>Score</span>
          </div>
          <ol>
            {Array.from({ length: 10 }, (_, index) => (
              <li key={index}>
                <div className="stand-row stand-skeleton" aria-hidden="true">
                  <span className="stand-index">#{index + 1}</span>
                  <span className="stand-avatar stand-shimmer" />
                  <span className="rc-member">
                    <span className="stand-bar stand-bar-name stand-shimmer" />
                    <span className="stand-bar stand-bar-handle stand-shimmer" />
                  </span>
                  <span className="stand-points">
                    <span className="stand-bar stand-bar-points stand-shimmer" />
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
