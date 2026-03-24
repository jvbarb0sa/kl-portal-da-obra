import { MessageCircle, Send, Mail, Headphones, Users } from 'lucide-react';

interface ChatEmptyStateProps {
  type: 'no-selection' | 'no-messages' | 'no-results' | 'no-conversations';
  searchTerm?: string;
  conversationName?: string;
  onNewConversation?: () => void;
}

export function ChatEmptyState({ type, searchTerm, conversationName, onNewConversation }: ChatEmptyStateProps) {
  if (type === 'no-selection') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8" style={{ background: '#f0f2f5' }}>
        <div className="relative mb-6">
          <div
            className="h-16 w-16 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #1a2b5e, #243d7a)', boxShadow: '0 8px 24px rgba(26,43,94,0.3)' }}
          >
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
          <div
            className="absolute -bottom-2 -right-2 h-8 w-8 rounded-xl flex items-center justify-center"
            style={{ background: '#e8472a', boxShadow: '0 4px 12px rgba(232,71,42,0.4)' }}
          >
            <Send className="h-4 w-4 text-white" />
          </div>
        </div>
        <h3 className="text-[20px] font-extrabold mb-2" style={{ color: '#0a0f1e' }}>
          Chat KL
        </h3>
        <p className="text-[14px] max-w-[280px] mb-6 leading-relaxed" style={{ color: '#718096' }}>
          Selecione uma conversa ao lado ou inicie uma nova mensagem para começar
        </p>
        {onNewConversation && (
          <button
            onClick={onNewConversation}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[14px] font-bold text-white transition-all hover:translate-y-[-1px]"
            style={{
              background: 'linear-gradient(135deg, #1a2b5e, #2e5096)',
              boxShadow: '0 6px 16px rgba(26,43,94,0.35)',
            }}
          >
            <Mail className="h-4 w-4" /> Nova mensagem
          </button>
        )}
        <div className="flex items-center gap-4 mt-8">
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: '#a0aec0' }}>
            <span className="font-mono">@</span> mencionar
          </div>
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: '#a0aec0' }}>
            <Headphones className="h-3 w-3" /> áudio
          </div>
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: '#a0aec0' }}>
            <span>📎</span> arquivos
          </div>
        </div>
      </div>
    );
  }

  if (type === 'no-conversations') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <div
          className="h-14 w-14 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'rgba(255,255,255,0.08)' }}
        >
          <Users className="h-7 w-7" style={{ color: 'rgba(255,255,255,0.4)' }} />
        </div>
        <h3 className="text-[16px] font-bold mb-1 text-white/80">
          Nenhuma conversa ainda
        </h3>
        <p className="text-[13px] mb-4" style={{ color: 'rgba(255,255,255,0.35)' }}>
          Inicie sua primeira conversa com a equipe
        </p>
        {onNewConversation && (
          <button
            onClick={onNewConversation}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-bold text-white transition-all"
            style={{
              background: '#e8472a',
              boxShadow: '0 4px 12px rgba(232,71,42,0.35)',
            }}
          >
            <Mail className="h-4 w-4" /> Iniciar conversa
          </button>
        )}
      </div>
    );
  }

  if (type === 'no-messages') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div
          className="h-14 w-14 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'hsl(220 45% 96%)', boxShadow: '0 4px 12px rgba(26,43,94,0.08)' }}
        >
          <Send className="h-7 w-7" style={{ color: '#1a2b5e' }} />
        </div>
        <h3 className="text-[17px] font-extrabold mb-1" style={{ color: '#0a0f1e' }}>
          {conversationName ? `Converse com ${conversationName}` : 'Nenhuma mensagem ainda'}
        </h3>
        <p className="text-[14px] max-w-[240px]" style={{ color: '#718096' }}>
          Seja o primeiro a enviar uma mensagem! 👋
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <div
        className="h-12 w-12 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: '#f0f2f5' }}
      >
        <MessageCircle className="h-6 w-6" style={{ color: '#718096' }} />
      </div>
      <h3 className="text-[16px] font-bold mb-1" style={{ color: '#0a0f1e' }}>
        Nenhuma mensagem encontrada
      </h3>
      <p className="text-[14px]" style={{ color: '#718096' }}>
        Nenhum resultado para "{searchTerm}"
      </p>
    </div>
  );
}
