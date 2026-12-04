export default function SectionHeading({ eyebrow, title, intro, center = false }) {
  return (
    <div className={center ? 'section-heading center' : 'section-heading'}>
      <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
      {intro && <p>{intro}</p>}
    </div>
  )
}
