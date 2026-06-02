export interface Message {
  id: string
  senderId: string
  senderName: string
  content: string
  timestamp: Date
  isMe: boolean
}

export interface Conversation {
  id: string
  participantName: string
  listingTitle: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  messages: Message[]
}

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_1',
    participantName: 'John M.',
    listingTitle: '2BR in Kilimani',
    lastMessage: 'Saturday morning works for me. See you at 10 AM.',
    lastMessageTime: '2 min ago',
    unreadCount: 2,
    messages: [
      { id: 'm1', senderId: 'john', senderName: 'John M.', content: 'Hello, is this property still available? I am interested in viewing it this weekend.', timestamp: new Date(Date.now() - 3600000), isMe: false },
      { id: 'm2', senderId: 'me', senderName: 'You', content: 'Hi John! Yes, it\'s still available. Would you like to come see it on Saturday?', timestamp: new Date(Date.now() - 3000000), isMe: true },
      { id: 'm3', senderId: 'john', senderName: 'John M.', content: 'Saturday works well. What time would be convenient for you?', timestamp: new Date(Date.now() - 2400000), isMe: false },
      { id: 'm4', senderId: 'me', senderName: 'You', content: 'How about 10 AM? The apartment gets great morning light then.', timestamp: new Date(Date.now() - 1800000), isMe: true },
      { id: 'm5', senderId: 'john', senderName: 'John M.', content: 'Saturday morning works for me. See you at 10 AM.', timestamp: new Date(Date.now() - 120000), isMe: false },
    ],
  },
  {
    id: 'conv_2',
    participantName: 'Sarah W.',
    listingTitle: '1BR in Westlands',
    lastMessage: 'I can do KES 28,000 including service charge.',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    messages: [
      { id: 'm6', senderId: 'sarah', senderName: 'Sarah W.', content: 'Hello, I saw your listing and I would like to schedule a viewing on Saturday.', timestamp: new Date(Date.now() - 86400000 - 3600000), isMe: false },
      { id: 'm7', senderId: 'me', senderName: 'You', content: 'Hi Sarah! Saturday at 2 PM would work. The apartment is on the 5th floor with a great view.', timestamp: new Date(Date.now() - 86400000 - 1800000), isMe: true },
      { id: 'm8', senderId: 'sarah', senderName: 'Sarah W.', content: 'That sounds perfect. Is the rent still KES 30,000 or is it negotiable?', timestamp: new Date(Date.now() - 46800000), isMe: false },
      { id: 'm9', senderId: 'me', senderName: 'You', content: 'I can do KES 28,000 including service charge.', timestamp: new Date(Date.now() - 43200000), isMe: true },
    ],
  },
  {
    id: 'conv_3',
    participantName: 'Agents Hub',
    listingTitle: '3BR in Lavington',
    lastMessage: 'We have a client ready to move in by next week.',
    lastMessageTime: '3 days ago',
    unreadCount: 1,
    messages: [
      { id: 'm10', senderId: 'agent', senderName: 'Agents Hub', content: 'We have a client looking for properties in your area. Would you like to connect?', timestamp: new Date(Date.now() - 3 * 86400000), isMe: false },
      { id: 'm11', senderId: 'me', senderName: 'You', content: 'Sure, what kind of property are they looking for?', timestamp: new Date(Date.now() - 3 * 86400000 + 3600000), isMe: true },
      { id: 'm12', senderId: 'agent', senderName: 'Agents Hub', content: 'They want a 3-bedroom in Lavington or Kilimani. Budget around KES 80-100k.', timestamp: new Date(Date.now() - 3 * 86400000 + 7200000), isMe: false },
      { id: 'm13', senderId: 'me', senderName: 'You', content: 'I have a 3BR in Lavington at KES 95,000. It\'s available immediately.', timestamp: new Date(Date.now() - 3 * 86400000 + 10800000), isMe: true },
      { id: 'm14', senderId: 'agent', senderName: 'Agents Hub', content: 'We have a client ready to move in by next week.', timestamp: new Date(Date.now() - 2 * 86400000), isMe: false },
    ],
  },
]
