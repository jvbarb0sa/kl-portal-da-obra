export interface ChatUser {
  id: string;
  name: string;
  avatar?: string;
  role: string;
  online: boolean;
  lastSeen?: string;
}

export interface ChatConversation {
  id: string;
  type: 'channel' | 'group' | 'direct';
  name: string;
  icon?: string;
  isPinned: boolean;
  members: string[];
  lastMessage?: {
    content: string;
    senderName: string;
    timestamp: string;
  };
  unreadCount: number;
  description?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  type: 'text' | 'image' | 'pdf' | 'file' | 'system';
  content: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  createdAt: string;
  readBy: string[];
}

export const mockUsers: ChatUser[] = [
  { id: 'u1', name: 'João Victor', role: 'CMO/CTO', online: true },
  { id: 'u2', name: 'Maria Silva', role: 'Gestora de Obras', online: true, lastSeen: '2026-03-22T14:30:00' },
  { id: 'u3', name: 'Carlos Santos', role: 'Técnico Elétrico', online: false, lastSeen: '2026-03-22T11:15:00' },
  { id: 'u4', name: 'Ana Rodrigues', role: 'Técnica', online: false, lastSeen: '2026-03-21T18:00:00' },
];

export const CURRENT_USER_ID = 'u1';

export const mockConversations: ChatConversation[] = [
  {
    id: 'c1',
    type: 'channel',
    name: '# Geral — KL Engenharia',
    icon: 'megaphone',
    isPinned: true,
    members: ['u1', 'u2', 'u3', 'u4'],
    lastMessage: {
      content: 'Bem-vindos ao canal geral da KL Engenharia!',
      senderName: 'João Victor',
      timestamp: '2026-03-22T09:00:00',
    },
    unreadCount: 0,
    description: 'Canal geral para comunicação de toda a equipe KL Engenharia Elétrica.',
  },
  {
    id: 'c2',
    type: 'group',
    name: 'Ed. Lotus Tower',
    icon: 'building',
    isPinned: false,
    members: ['u1', 'u2', 'u3'],
    lastMessage: {
      content: 'Segue o diagrama unifilar atualizado.',
      senderName: 'Carlos Santos',
      timestamp: '2026-03-22T14:32:00',
    },
    unreadCount: 3,
    description: 'Grupo da obra Ed. Lotus Tower — instalações elétricas prediais.',
  },
  {
    id: 'c3',
    type: 'direct',
    name: 'Maria Silva',
    isPinned: false,
    members: ['u1', 'u2'],
    lastMessage: {
      content: 'Pode revisar o cronograma da Lotus?',
      senderName: 'Maria Silva',
      timestamp: '2026-03-22T13:15:00',
    },
    unreadCount: 1,
  },
];

export const mockMessages: ChatMessage[] = [
  // Canal Geral
  {
    id: 'm1',
    conversationId: 'c1',
    senderId: 'u1',
    type: 'system',
    content: 'João Victor criou o canal # Geral — KL Engenharia',
    createdAt: '2026-03-20T08:00:00',
    readBy: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'm2',
    conversationId: 'c1',
    senderId: 'u1',
    type: 'text',
    content: 'Bem-vindos ao canal geral da KL Engenharia! Usem este espaço para comunicações gerais da equipe. 🏗️',
    createdAt: '2026-03-20T08:01:00',
    readBy: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'm3',
    conversationId: 'c1',
    senderId: 'u2',
    type: 'text',
    content: 'Ótimo! Vai facilitar muito a comunicação entre as equipes de campo e escritório.',
    createdAt: '2026-03-20T08:05:00',
    readBy: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'm4',
    conversationId: 'c1',
    senderId: 'u1',
    type: 'text',
    content: 'Bem-vindos ao canal geral da KL Engenharia!',
    createdAt: '2026-03-22T09:00:00',
    readBy: ['u1', 'u2'],
  },

  // Ed. Lotus Tower
  {
    id: 'm5',
    conversationId: 'c2',
    senderId: 'u1',
    type: 'system',
    content: 'João Victor criou o grupo Ed. Lotus Tower',
    createdAt: '2026-03-21T10:00:00',
    readBy: ['u1', 'u2', 'u3'],
  },
  {
    id: 'm6',
    conversationId: 'c2',
    senderId: 'u2',
    type: 'text',
    content: 'Equipe, precisamos finalizar a passagem dos eletrodutos do 3º pavimento até sexta-feira. Alguém pode verificar se o material já chegou no almoxarifado?',
    createdAt: '2026-03-21T10:30:00',
    readBy: ['u1', 'u2', 'u3'],
  },
  {
    id: 'm7',
    conversationId: 'c2',
    senderId: 'u3',
    type: 'text',
    content: 'Maria, acabei de conferir. Temos 200m de eletroduto de 3/4" e 150m de 1". Vai faltar uns 50m de 1" para o 3º pavimento.',
    createdAt: '2026-03-21T11:15:00',
    readBy: ['u1', 'u2', 'u3'],
  },
  {
    id: 'm8',
    conversationId: 'c2',
    senderId: 'u3',
    type: 'image',
    content: 'Foto do estoque atual no almoxarifado',
    fileUrl: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=640',
    fileName: 'estoque-eletrodutos.jpg',
    fileSize: '2.3 MB',
    createdAt: '2026-03-21T11:16:00',
    readBy: ['u1', 'u2', 'u3'],
  },
  {
    id: 'm9',
    conversationId: 'c2',
    senderId: 'u3',
    type: 'pdf',
    content: 'Segue o diagrama unifilar atualizado.',
    fileUrl: '#',
    fileName: 'diagrama-unifilar-lotus-v3.pdf',
    fileSize: '4.7 MB',
    createdAt: '2026-03-22T14:32:00',
    readBy: ['u3'],
  },
  {
    id: 'm10',
    conversationId: 'c2',
    senderId: 'u2',
    type: 'text',
    content: 'Vou fazer o pedido do material faltante agora. Carlos, pode subir o diagrama atualizado no sistema de documentos também?',
    createdAt: '2026-03-22T14:35:00',
    readBy: ['u2'],
  },

  // Direto João ↔ Maria
  {
    id: 'm11',
    conversationId: 'c3',
    senderId: 'u2',
    type: 'text',
    content: 'Pode revisar o cronograma da Lotus? Acho que precisamos antecipar a fase de cabeamento.',
    createdAt: '2026-03-22T13:15:00',
    readBy: ['u2'],
  },
  {
    id: 'm12',
    conversationId: 'c3',
    senderId: 'u1',
    type: 'text',
    content: 'Vou verificar agora. Te retorno em 30 minutos.',
    createdAt: '2026-03-22T13:20:00',
    readBy: ['u1', 'u2'],
  },
];

export function getUserById(id: string): ChatUser | undefined {
  return mockUsers.find((u) => u.id === id);
}

export function getConversationMessages(conversationId: string): ChatMessage[] {
  return mockMessages.filter((m) => m.conversationId === conversationId);
}

export function formatMessageTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function formatMessageDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Hoje';
  if (date.toDateString() === yesterday.toDateString()) return 'Ontem';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatLastSeen(dateStr?: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `visto às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
}
