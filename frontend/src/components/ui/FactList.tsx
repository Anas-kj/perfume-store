export function FactList({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <dl className="mt-1 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="flex flex-col gap-[6px] rounded-field border border-line bg-ivory p-4"
        >
          <dt className="text-[11px] tracking-column text-subtle">{fact.label}</dt>
          <dd className="text-[15px]">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}
