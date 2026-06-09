export const WATER_INFO = {
  constant: {
    label: 'Constant water',
    description: 'Water is available 24/7 from the main supply or a borehole. Nairobi\'s best — most properties with this have a storage tank.',
    className: 'bg-green-100 text-green-800',
    dot: 'bg-green-500',
  },
  intermittent: {
    label: 'Intermittent water',
    description: 'Water flows on a schedule, typically a few hours per day. This is the norm for most Nairobi properties.',
    className: 'bg-amber-100 text-amber-800',
    dot: 'bg-amber-500',
  },
  none: {
    label: 'No water',
    description: 'No running water on the property. Tenants arrange delivery from a water vendor or use a shared tap. Confirm with the landlord.',
    className: 'bg-red-100 text-red-800',
    dot: 'bg-red-500',
  },
} as const

export type WaterAvailability = keyof typeof WATER_INFO
