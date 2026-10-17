export default function Header({ title, children }) {
  return (
    <header className="header">
      <h2>{title}</h2>
      <div className="header-controls">{children}</div>
    </header>
  )
}
