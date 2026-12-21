/** `key: value` with the value as a link, or a placeholder while unknown. */
export function ContactDetail({
  name,
  href,
  text,
  placeholder,
}: {
  name: string
  href: string | null
  text: string | null
  placeholder: string
}) {
  return (
    <div>
      <span className="text-syntax-number">{name}</span>:{" "}
      {href && text ? (
        <a
          href={href}
          className="text-accent underline underline-offset-5 hover:text-accent-hover"
        >
          {text}
        </a>
      ) : (
        <span className="text-syntax-type">{placeholder}</span>
      )}
    </div>
  )
}
