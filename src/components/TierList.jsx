export default function TierList({ block, editable = false }) {
  const tiers = block.tiers || []

  return (
        <div className="tierlist" tabIndex={editable ? 0 : undefined}>
      {tiers.map((tier, index) => (
        <div className="tier-row" key={index}>
          <div className="tier-label" style={{ background: tier.color }}>
            {tier.label}
          </div>
          <div className="tier-items">
            {(tier.items || []).filter((name) => name.trim()).map((name, i) => (
              <span className="tier-item" key={i}>
                {name}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}