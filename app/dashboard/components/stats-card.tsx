interface StatsCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
}

export default function StatsCard({ label, value, icon }: StatsCardProps) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 transition-all duration-300 hover:shadow-lg hover:shadow-blue-400/15 hover:ring-2 hover:ring-blue-400">
      <div className="flex items-center gap-3 text-gray-500">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          {icon}
        </div>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="mt-3 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  )
}
