/* ──────────────────────────────────────────
   Chat Mock Data — KL Engenharia
   ────────────────────────────────────────── */

export interface MockUser {
  id: string;
  name: string;
  role: string;
  status: 'online' | 'busy' | 'away' | 'offline';
  avatarBg: string;
}

export interface MockConversation {
  id: string;
  type: 'channel' | 'group' | 'direct';
  name: string;
  memberIds: string[];
  isPinned: boolean;
  description?: string;
  pinnedMessage?: string;
}

export interface MockMessage {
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

// ── Users ──

export const CURRENT_USER_ID = 'u1';

export const mockUsers: MockUser[] = [
  { id: 'u1', name: 'João Victor',   role: 'CMO/CTO',             status: 'online',  avatarBg: '#1a2b5e' },
  { id: 'u2', name: 'Maria Silva',   role: 'Gestora de Projetos', status: 'online',  avatarBg: '#0369a1' },
  { id: 'u3', name: 'Carlos Santos', role: 'Montador Sênior',     status: 'away',    avatarBg: '#374151' },
  { id: 'u4', name: 'Ana Rodrigues', role: 'Técnica de QA',       status: 'offline', avatarBg: '#6b21a8' },
  { id: 'u5', name: 'Pedro Lima',    role: 'Montador Jr',         status: 'online',  avatarBg: '#065f46' },
];

export function getUserById(id: string): MockUser | undefined {
  return mockUsers.find((u) => u.id === id);
}

// ── Conversations ──

const today = new Date();
const todayStr = today.toISOString().slice(0, 10);
const yesterday = new Date(today);
yesterday.setDate(yesterday.getDate() - 1);
const yesterdayStr = yesterday.toISOString().slice(0, 10);

export const mockConversations: MockConversation[] = [
  {
    id: 'c-geral',
    type: 'channel',
    name: '# Geral — KL Engenharia',
    memberIds: ['u1', 'u2', 'u3', 'u4', 'u5'],
    isPinned: true,
    description: 'Canal geral para comunicação de toda a equipe KL Engenharia Elétrica.',
  },
  {
    id: 'c-lotus',
    type: 'group',
    name: 'Ed. Lotus Tower',
    memberIds: ['u1', 'u2', 'u3', 'u5'],
    isPinned: false,
    description: 'Grupo da obra Ed. Lotus Tower — instalações elétricas prediais.',
    pinnedMessage: '⚠️ Entrega: sexta-feira 28/03 até 17h',
  },
  {
    id: 'c-prefeitura',
    type: 'group',
    name: 'QDG Prefeitura Municipal',
    memberIds: ['u1', 'u2', 'u3', 'u4'],
    isPinned: false,
    description: 'Quadro de distribuição geral — Prefeitura Municipal.',
  },
  {
    id: 'c-jv-ms',
    type: 'direct',
    name: 'Maria Silva',
    memberIds: ['u1', 'u2'],
    isPinned: false,
  },
  {
    id: 'c-cs-pl',
    type: 'direct',
    name: 'Carlos Santos',
    memberIds: ['u3', 'u5'],
    isPinned: false,
  },
];

// ── Messages ──

export const mockMessages: MockMessage[] = [
  // ─── Canal Geral ───
  {
    id: 'mg1', conversationId: 'c-geral', senderId: 'u1', type: 'text',
    content: 'Bom dia equipe! Esta semana temos 3 quadros para entregar. Lotus Tower (sexta), Residencial Park (quinta) e o QDG da Prefeitura (quarta). Foco total!',
    createdAt: `${todayStr}T09:00:00`, readBy: ['u1', 'u2', 'u3', 'u4', 'u5'],
  },
  {
    id: 'mg2', conversationId: 'c-geral', senderId: 'u2', type: 'text',
    content: 'Entendido João. Já organizei as ordens de montagem. @Carlos Santos o seu quadro é o da Prefeitura.',
    createdAt: `${todayStr}T09:05:00`, readBy: ['u1', 'u2', 'u3'],
  },
  {
    id: 'mg3', conversationId: 'c-geral', senderId: 'u3', type: 'text',
    content: 'Recebi! Vou começar pelo barramento hoje.',
    createdAt: `${todayStr}T09:07:00`, readBy: ['u1', 'u2', 'u3'],
  },
  {
    id: 'mg4', conversationId: 'c-geral', senderId: 'u4', type: 'text',
    content: 'O diagrama do Lotus Tower foi atualizado ontem. Já enviei por e-mail mas vou subir aqui também.',
    createdAt: `${todayStr}T09:10:00`, readBy: ['u1', 'u4'],
  },
  {
    id: 'mg5', conversationId: 'c-geral', senderId: 'u1', type: 'text',
    content: 'Perfeito Ana. Sempre centralizem os arquivos aqui.',
    createdAt: `${todayStr}T09:15:00`, readBy: ['u1', 'u2'],
  },

  // ─── Ed. Lotus Tower ───
  {
    id: 'ml1', conversationId: 'c-lotus', senderId: 'u2', type: 'text',
    content: 'Carlos, como está o andamento do QDC do Lotus?',
    createdAt: `${yesterdayStr}T14:30:00`, readBy: ['u1', 'u2', 'u3', 'u5'],
  },
  {
    id: 'ml2', conversationId: 'c-lotus', senderId: 'u3', type: 'text',
    content: 'Barramento principal instalado. Falta fazer as conexões dos disjuntores do 3º ao 8º andar.',
    createdAt: `${yesterdayStr}T14:45:00`, readBy: ['u1', 'u2', 'u3', 'u5'],
  },
  {
    id: 'ml3', conversationId: 'c-lotus', senderId: 'u3', type: 'image',
    content: 'Barramento principal concluído',
    fileUrl: '',
    fileName: 'barramento-principal.jpg',
    fileSize: '1.8 MB',
    createdAt: `${yesterdayStr}T15:00:00`, readBy: ['u1', 'u2', 'u3', 'u5'],
  },
  {
    id: 'ml4', conversationId: 'c-lotus', senderId: 'u5', type: 'text',
    content: 'Boa! Vou ajudar nas conexões amanhã.',
    createdAt: `${yesterdayStr}T15:02:00`, readBy: ['u1', 'u2', 'u3', 'u5'],
  },
  {
    id: 'ml5', conversationId: 'c-lotus', senderId: 'u2', type: 'text',
    content: 'Bom dia! Pedro, começa pelas conexões do 3º andar. Carlos faz do 4º ao 6º.',
    createdAt: `${todayStr}T08:30:00`, readBy: ['u1', 'u2', 'u3', 'u5'],
  },
  {
    id: 'ml6', conversationId: 'c-lotus', senderId: 'u3', type: 'pdf',
    content: '',
    fileUrl: '#',
    fileName: 'Diagrama_Lotus_Tower_v4.pdf',
    fileSize: '2.4 MB',
    createdAt: `${todayStr}T08:35:00`, readBy: ['u1', 'u3'],
  },
  {
    id: 'ml7', conversationId: 'c-lotus', senderId: 'u5', type: 'text',
    content: 'Já estou na bancada. @Carlos Santos pode me passar os bornes reserva?',
    createdAt: `${todayStr}T08:40:00`, readBy: ['u1', 'u5'],
  },
  {
    id: 'ml8', conversationId: 'c-lotus', senderId: 'u3', type: 'text',
    content: 'Sim, já separo.',
    createdAt: `${todayStr}T09:00:00`, readBy: ['u1', 'u3'],
  },
  {
    id: 'ml9', conversationId: 'c-lotus', senderId: '', type: 'system',
    content: 'Ana Rodrigues fixou uma mensagem',
    createdAt: `${todayStr}T09:10:00`, readBy: [],
  },

  // ─── QDG Prefeitura ───
  {
    id: 'mp1', conversationId: 'c-prefeitura', senderId: 'u4', type: 'text',
    content: 'Fiz a revisão do diagrama. Tinha um erro na numeração dos circuitos. Arquivo corrigido.',
    createdAt: `${yesterdayStr}T16:00:00`, readBy: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'mp2', conversationId: 'c-prefeitura', senderId: 'u4', type: 'file',
    content: '',
    fileUrl: '#',
    fileName: 'QDG_Prefeitura_Rev2.dwg',
    fileSize: '8.1 MB',
    createdAt: `${yesterdayStr}T16:05:00`, readBy: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'mp3', conversationId: 'c-prefeitura', senderId: 'u1', type: 'text',
    content: 'Obrigado Ana! Carlos, confirma que recebeu o arquivo correto.',
    createdAt: `${yesterdayStr}T16:10:00`, readBy: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'mp4', conversationId: 'c-prefeitura', senderId: 'u3', type: 'text',
    content: 'Confirmado. Já estou trabalhando com a Rev2.',
    createdAt: `${yesterdayStr}T16:15:00`, readBy: ['u1', 'u2', 'u3', 'u4'],
  },
  {
    id: 'mp5', conversationId: 'c-prefeitura', senderId: 'u2', type: 'text',
    content: 'Prazo é quarta. Como estamos?',
    createdAt: `${todayStr}T07:45:00`, readBy: ['u1', 'u2', 'u3'],
  },
  {
    id: 'mp6', conversationId: 'c-prefeitura', senderId: 'u3', type: 'text',
    content: '30% concluído. Dentro do prazo.',
    createdAt: `${todayStr}T07:50:00`, readBy: ['u1', 'u2', 'u3'],
  },

  // ─── Direto João ↔ Maria ───
  {
    id: 'md1', conversationId: 'c-jv-ms', senderId: 'u2', type: 'text',
    content: 'João, o cliente do Lotus Tower ligou pedindo fotos do progresso. Posso enviar as que o Carlos mandou?',
    createdAt: `${todayStr}T08:00:00`, readBy: ['u1', 'u2'],
  },
  {
    id: 'md2', conversationId: 'c-jv-ms', senderId: 'u1', type: 'text',
    content: 'Pode sim. Manda pelo portal do cliente também além daqui.',
    createdAt: `${todayStr}T08:05:00`, readBy: ['u1', 'u2'],
  },
  {
    id: 'md3', conversationId: 'c-jv-ms', senderId: 'u2', type: 'text',
    content: 'Perfeito, já faço isso.',
    createdAt: `${todayStr}T08:06:00`, readBy: ['u1', 'u2'],
  },
  {
    id: 'md4', conversationId: 'c-jv-ms', senderId: 'u1', type: 'text',
    content: 'Maria, confirma pra mim: o quadro da Prefeitura tem os bornes numerados corretamente?',
    createdAt: `${todayStr}T08:20:00`, readBy: ['u1', 'u2'],
  },
  {
    id: 'md5', conversationId: 'c-jv-ms', senderId: 'u2', type: 'text',
    content: 'Vou verificar agora com a Ana e te retorno.',
    createdAt: `${todayStr}T08:25:00`, readBy: ['u1', 'u2'],
  },

  // ─── Direto Carlos ↔ Pedro ───
  {
    id: 'mc1', conversationId: 'c-cs-pl', senderId: 'u5', type: 'text',
    content: 'Carlos, os bornes são os de 6mm ou 10mm?',
    createdAt: `${todayStr}T09:05:00`, readBy: ['u3', 'u5'],
  },
  {
    id: 'mc2', conversationId: 'c-cs-pl', senderId: 'u3', type: 'text',
    content: '6mm. Seção 16 do diagrama confirma.',
    createdAt: `${todayStr}T09:08:00`, readBy: ['u3', 'u5'],
  },
  {
    id: 'mc3', conversationId: 'c-cs-pl', senderId: 'u5', type: 'text',
    content: 'Valeu!',
    createdAt: `${todayStr}T09:09:00`, readBy: ['u3', 'u5'],
  },
];

// ── Helpers ──

export function getConversationMessages(conversationId: string): MockMessage[] {
  return mockMessages.filter((m) => m.conversationId === conversationId);
}

export function getLastMessage(conversationId: string): MockMessage | undefined {
  const msgs = getConversationMessages(conversationId);
  return msgs[msgs.length - 1];
}

export function getUnreadCount(conversationId: string, userId: string): number {
  const msgs = getConversationMessages(conversationId);
  return msgs.filter((m) => m.senderId !== userId && !m.readBy.includes(userId) && m.type !== 'system').length;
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

/** Sort conversations by most-recent message timestamp */
export function getSortedConversations(): MockConversation[] {
  return [...mockConversations].sort((a, b) => {
    const aLast = getLastMessage(a.id);
    const bLast = getLastMessage(b.id);
    const aTime = aLast ? new Date(aLast.createdAt).getTime() : 0;
    const bTime = bLast ? new Date(bLast.createdAt).getTime() : 0;
    return bTime - aTime;
  });
}

/** Conversation display name for directs (shows other person's name) */
export function getConversationDisplayName(conv: MockConversation, currentUserId: string): string {
  if (conv.type === 'direct') {
    const otherId = conv.memberIds.find((id) => id !== currentUserId);
    if (otherId) {
      const user = getUserById(otherId);
      return user?.name || conv.name;
    }
  }
  return conv.name;
}
