import { Plus } from '@phosphor-icons/react';

interface ChatEmptyStateProps {
  type: 'no-selection' | 'no-messages' | 'no-results' | 'no-conversations';
  searchTerm?: string;
  conversationName?: string;
  onNewConversation?: () => void;
}

export function ChatEmptyState({ type, searchTerm, conversationName, onNewConversation }: ChatEmptyStateProps) {
  if (type === 'no-selection') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-background">
        <p className="text-[14px] font-normal text-muted-foreground">
          Selecione uma conversa para começar
        </p>
        {onNewConversation && (
          <button
            onClick={onNewConversation}
            className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-colors text-muted-foreground border border-border hover:bg-muted"
          >
            <Plus className="h-3.5 w-3.5" /> Nova mensagem
          </button>
        )}
      </div>
    );
  }

  if (type === 'no-conversations') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <p className="text-[14px] font-normal mb-3 text-muted-foreground">
          Nenhuma conversa ainda
        </p>
        {onNewConversation && (
          <button
            onClick={onNewConversation}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium text-white transition-colors"
            style={{ background: '#e8472a' }}
          >
            <Plus className="h-3.5 w-3.5" /> Iniciar conversa
          </button>
        )}
      </div>
    );
  }

  if (type === 'no-messages') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <p className="text-[14px] font-normal text-muted-foreground">
          {conversationName ? `Envie a primeira mensagem para ${conversationName}` : 'Envie a primeira mensagem'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <p className="text-[14px] font-normal text-muted-foreground">
        Nenhum resultado para "{searchTerm}"
      </p>
    </div>
  );
}
