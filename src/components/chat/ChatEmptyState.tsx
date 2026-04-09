import { motion } from 'framer-motion';
import { MessageSquare, Plus, Send, ArrowRight, Users, Hash } from 'lucide-react';

interface ChatEmptyStateProps {
  type: 'no-selection' | 'no-messages' | 'no-results' | 'no-conversations';
  searchTerm?: string;
  conversationName?: string;
  onNewConversation?: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export function ChatEmptyState({ type, searchTerm, conversationName, onNewConversation }: ChatEmptyStateProps) {
  if (type === 'no-selection') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-background relative overflow-hidden">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10 max-w-[320px]">
          {/* Clean icon */}
          <motion.div variants={itemVariants} className="relative mx-auto mb-8">
            <div className="h-[72px] w-[72px] rounded-[18px] bg-secondary/60 border border-border/40 flex items-center justify-center mx-auto">
              <MessageSquare className="h-8 w-8 text-muted-foreground/30" />
            </div>
          </motion.div>

          <motion.h3 variants={itemVariants} className="text-[16px] font-semibold text-foreground mb-1.5 tracking-tight">
            Comunicação da equipe
          </motion.h3>
          <motion.p variants={itemVariants} className="text-[13px] text-muted-foreground leading-relaxed mb-8">
            Selecione uma conversa ao lado ou inicie uma nova.
          </motion.p>

          {onNewConversation && (
            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNewConversation}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] text-[13px] font-semibold transition-all text-primary-foreground bg-primary hover:bg-primary/90 shadow-sm"
            >
              <Plus className="h-4 w-4" /> Nova conversa
            </motion.button>
          )}
        </motion.div>
      </div>
    );
  }

  if (type === 'no-conversations') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-[280px]">
          <motion.div variants={itemVariants} className="h-14 w-14 rounded-[14px] bg-secondary/60 border border-border/40 flex items-center justify-center mx-auto mb-5">
            <Users className="h-6 w-6 text-muted-foreground/30" />
          </motion.div>
          <motion.p variants={itemVariants} className="text-[15px] font-semibold mb-1 text-foreground">
            Nenhuma conversa
          </motion.p>
          <motion.p variants={itemVariants} className="text-[13px] text-muted-foreground leading-relaxed mb-6">
            Comece a se comunicar com sua equipe.
          </motion.p>
          {onNewConversation && (
            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNewConversation}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] text-[13px] font-semibold text-primary-foreground bg-primary hover:bg-primary/90 transition-colors shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" /> Iniciar conversa
            </motion.button>
          )}
        </motion.div>
      </div>
    );
  }

  if (type === 'no-messages') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-[260px]">
          <motion.div variants={itemVariants} className="h-14 w-14 rounded-[14px] bg-secondary/60 border border-border/40 flex items-center justify-center mx-auto mb-5">
            <Send className="h-5 w-5 text-muted-foreground/30 -rotate-12" />
          </motion.div>
          <motion.p variants={itemVariants} className="text-[15px] font-semibold text-foreground mb-1">
            {conversationName ? `Converse com ${conversationName}` : 'Inicie a conversa'}
          </motion.p>
          <motion.p variants={itemVariants} className="text-[13px] text-muted-foreground">
            Envie a primeira mensagem para começar.
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-[260px]">
        <div className="h-12 w-12 rounded-[12px] bg-secondary/60 border border-border/40 flex items-center justify-center mx-auto mb-4">
          <MessageSquare className="h-5 w-5 text-muted-foreground/30" />
        </div>
        <p className="text-[13px] text-muted-foreground">
          Nenhum resultado para "<span className="font-medium text-foreground">{searchTerm}</span>"
        </p>
      </motion.div>
    </div>
  );
}
