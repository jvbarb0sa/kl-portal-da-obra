import { MessageCircle, Send } from 'lucide-react';

interface ChatEmptyStateProps {
  type: 'no-selection' | 'no-messages' | 'no-results';
  searchTerm?: string;
}

export function ChatEmptyState({ type, searchTerm }: ChatEmptyStateProps) {
  if (type === 'no-selection') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <MessageCircle className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-base font-semibold text-foreground mb-1">Selecione uma conversa</h3>
        <p className="text-sm text-muted-foreground max-w-[240px]">
          Escolha uma conversa na lista ou inicie uma nova
        </p>
      </div>
    );
  }

  if (type === 'no-messages') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <Send className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-base font-semibold text-foreground mb-1">Nenhuma mensagem ainda</h3>
        <p className="text-sm text-muted-foreground">Seja o primeiro a enviar uma mensagem!</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
        <MessageCircle className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1">Nenhuma mensagem encontrada</h3>
      <p className="text-sm text-muted-foreground">
        Nenhuma mensagem encontrada para "{searchTerm}"
      </p>
    </div>
  );
}
