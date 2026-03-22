import { MessageCircle } from 'lucide-react';

export default function InternalChat() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <div className="h-16 w-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: 'hsl(220 45% 96%)' }}>
        <MessageCircle className="h-8 w-8" style={{ color: '#1a2b5e' }} />
      </div>
      <h2 className="text-xl font-bold text-foreground mb-2">Chat em breve</h2>
      <p className="text-sm text-muted-foreground max-w-xs">
        O módulo de chat está sendo finalizado e estará disponível em breve.
      </p>
    </div>
  );
}
