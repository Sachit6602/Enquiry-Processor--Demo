'use client'

export default function LineItemsTable({ items }) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-[#aaa] text-sm">
        No line items extracted.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#e0e0e0]">
            <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-[#aaa] font-medium w-16">Qty</th>
            <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-[#aaa] font-medium">Configuration</th>
            <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-[#aaa] font-medium">Colour</th>
            <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-[#aaa] font-medium">CNC Logo</th>
            <th className="text-left py-3 px-4 text-xs uppercase tracking-widest text-[#aaa] font-medium">Equipment</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr
              key={i}
              className={`border-b border-[#f0f0f0] hover:bg-[#fafafa] transition-colors ${
                i % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'
              }`}
            >
              <td className="py-3 px-4">
                <span className="inline-flex items-center justify-center w-8 h-8 bg-[#E24B4A] text-white font-bold text-sm">
                  {item.qty}
                </span>
              </td>
              <td className="py-3 px-4 text-[#222] font-medium">{item.configuration}</td>
              <td className="py-3 px-4">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-3 h-3 border border-[#e0e0e0] shrink-0"
                    style={{ backgroundColor: colourToHex(item.colour) }}
                  />
                  <span className="text-[#333]">{item.colour}</span>
                </span>
              </td>
              <td className="py-3 px-4">
                {item.cnc_logo ? (
                  <span className="text-[#E24B4A] text-xs font-medium uppercase tracking-wide">
                    {item.cnc_logo}
                  </span>
                ) : (
                  <span className="text-[#ccc] text-xs">None</span>
                )}
              </td>
              <td className="py-3 px-4 text-[#777] text-xs">{item.equipment}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-[#e0e0e0]">
            <td colSpan={5} className="py-2 px-4 text-xs text-[#bbb] text-right">
              {items.length} line item{items.length !== 1 ? 's' : ''} •{' '}
              {items.reduce((sum, i) => sum + i.qty, 0)} total units
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function colourToHex(colour) {
  const map = {
    red: '#dc2626', black: '#1a1a1a', white: '#f5f5f5', blue: '#2563eb',
    green: '#16a34a', yellow: '#ca8a04', orange: '#ea580c', purple: '#9333ea',
    grey: '#6b7280', gray: '#6b7280', silver: '#9ca3af', brown: '#92400e',
    navy: '#1e3a5f', pink: '#ec4899',
  }
  return map[colour?.toLowerCase().trim()] ?? '#aaaaaa'
}
