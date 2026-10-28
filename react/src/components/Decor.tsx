// Organic blobs and leaf sprigs echoing the mock-up background.

const BLOB =
  'M44.7,-61.4C57.1,-52.3,66,-38.4,71.1,-22.9C76.2,-7.4,77.5,9.7,71.4,23.6C65.3,37.5,51.8,48.2,37.3,57.6C22.8,67,7.3,75.1,-9.1,76.4C-25.5,77.7,-42.8,72.2,-55.2,61C-67.6,49.8,-75.1,32.9,-77.6,15.5C-80.1,-1.9,-77.6,-19.8,-68.6,-33.3C-59.6,-46.8,-44.1,-55.9,-29.1,-64.2C-14.1,-72.5,0.4,-80,14.6,-78.3C28.8,-76.6,32.3,-70.5,44.7,-61.4Z'

function Sprig({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 200">
      <path d="M60 195 C 58 140, 62 80, 60 10" stroke="var(--leaf)" strokeWidth="3" fill="none" />
      {[40, 75, 110, 145].map((y, i) => (
        <g key={y}>
          <ellipse cx="38" cy={y} rx="24" ry="9" transform={`rotate(-30 38 ${y})`} fill="var(--leaf)" opacity={0.9 - i * 0.1} />
          <ellipse cx="82" cy={y + 12} rx="24" ry="9" transform={`rotate(30 82 ${y + 12})`} fill="var(--leaf)" opacity={0.9 - i * 0.1} />
        </g>
      ))}
    </svg>
  )
}

export function Decor() {
  return (
    <div className="decor" aria-hidden="true">
      <svg className="blob blob-tl" viewBox="-100 -100 200 200">
        <path d={BLOB} />
      </svg>
      <svg className="blob blob-tr" viewBox="-100 -100 200 200">
        <path d={BLOB} />
        <path d="M-40 -60 C 0 -20, -20 30, 30 60" className="blob-line" />
      </svg>
      <svg className="blob blob-bl" viewBox="-100 -100 200 200">
        <path d={BLOB} />
      </svg>
      <svg className="blob blob-br" viewBox="-100 -100 200 200">
        <path d={BLOB} />
      </svg>
      <Sprig className="sprig sprig-l" />
      <Sprig className="sprig sprig-r" />
    </div>
  )
}
