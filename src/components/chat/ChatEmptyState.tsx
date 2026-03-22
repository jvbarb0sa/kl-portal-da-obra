import { MessageCircle, Send, Mail } from 'lucide-react';

interface ChatEmptyStateProps {
  type: 'no-selection' | 'no-messages' | 'no-results';
  searchTerm?: string;
  onNewConversation?: () => void;
}

export function ChatEmptyState({ type, searchTerm, onNewConversation }: ChatEmptyStateProps) {
  if (type === 'no-selection') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        {/* Dual chat bubble icon */}
        <div className="relative mb-5">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center"
            style={{ background: 'hsl(220 45% 96%)' }}
          >
            <MessageCircle className="h-5 w-5" style={{ color: '#1a2b5e' }} />
          </div>
          <div
            className="absolute -bottom-1 -right-1 h-6 w-6 rounded-lg flex items-center justify-center"
            style={{ background: '#e8472a' }}
          >
            <MessageCircle className="h-3 w-3 text-white" />
          </div>
        </div>
        <h3 className="text-[18px] font-bold mb-1" style={{ color: '#0a0f1e' }}>
          Bem-vindo ao Chat KL
        </h3>
        <p className="text-[14px] max-w-[260px] mb-4" style={{ color: '#718096' }}>
          Selecione uma conversa ou inicie uma nova mensagem
        </p>
        {onNewConversation && (
          <button
            onClick={onNewConversation}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold text-white transition-all"
            style={{
              background: 'linear-gradient(135deg, #1a2b5e, #2e5096)',
              boxShadow: '0 4px 12px rgba(26,43,94,0.35)',
            }}
          >
            <Mail className="h-4 w-4" /> Nova mensagem
          </button>
        )}
        <p className="text-[11px] italic mt-6" style={{ color: '#a0aec0' }}>
          Dica: use @ para mencionar alguém e / para ações rápidas
        </p>
      </div>
    );
  }

  if (type === 'no-messages') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div
          className="h-12 w-12 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'hsl(220 45% 96%)' }}
        >
          <Send className="h-6 w-6" style={{ color: '#1a2b5e' }} />
        </div>
        <h3 className="text-[16px] font-bold mb-1" style={{ color: '#0a0f1e' }}>
          Nenhuma mensagem ainda
        </h3>
        <p className="text-[14px]" style={{ color: '#718096' }}>
          Seja o primeiro a enviar uma mensagem!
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
        Nenhuma mensagem encontrada para "{searchTerm}"
      </p>
    </div>
  );
}
