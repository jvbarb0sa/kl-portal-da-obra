import { motion } from 'framer-motion';
import { MessageSquare, Plus, Send, Sparkles, Users, Hash, Shield } from 'lucide-react';

interface ChatEmptyStateProps {
  type: 'no-selection' | 'no-messages' | 'no-results' | 'no-conversations';
  searchTerm?: string;
  conversationName?: string;
  onNewConversation?: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

export function ChatEmptyState({ type, searchTerm, conversationName, onNewConversation }: ChatEmptyStateProps) {
  if (type === 'no-selection') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-background relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)', backgroundSize: '32px 32px' }} />

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10 max-w-[360px]">
          {/* Animated icon cluster */}
          <motion.div variants={itemVariants} className="relative mx-auto mb-6 h-24 w-24">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 rotate-6" />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[hsl(var(--navy))]/10 to-transparent -rotate-3" />
            <div className="relative h-full w-full rounded-2xl bg-card border border-border/50 flex items-center justify-center shadow-sm">
              <MessageSquare className="h-10 w-10 text-primary/40" />
            </div>
            {/* Floating mini badges */}
            <motion.div
              animate={{ y: [-2, 2, -2] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-[#e8472a] flex items-center justify-center shadow-md"
            >
              <Hash className="h-3.5 w-3.5 text-white" />
            </motion.div>
            <motion.div
              animate={{ y: [2, -2, 2] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-1 -left-2 h-7 w-7 rounded-full bg-[hsl(var(--navy))] flex items-center justify-center shadow-md"
            >
              <Users className="h-3 w-3 text-white" />
            </motion.div>
          </motion.div>

          <motion.h3 variants={itemVariants} className="text-[17px] font-semibold text-foreground mb-2 tracking-tight">
            Suas conversas
          </motion.h3>
          <motion.p variants={itemVariants} className="text-[13px] text-muted-foreground/70 leading-relaxed mb-6">
            Selecione uma conversa ao lado ou inicie uma nova para se comunicar com sua equipe.
          </motion.p>

          {/* Feature hints */}
          <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3 mb-6">
            {[
              { icon: Send, label: 'Mensagens' },
              { icon: Shield, label: 'Criptografia' },
              { icon: Sparkles, label: 'Transcrição IA' },
            ].map((feat) => (
              <div key={feat.label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-secondary/40">
                <feat.icon className="h-4 w-4 text-muted-foreground/50" />
                <span className="text-[10px] font-medium text-muted-foreground/60">{feat.label}</span>
              </div>
            ))}
          </motion.div>

          {onNewConversation && (
            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNewConversation}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[13px] font-semibold transition-all text-white shadow-md hover:shadow-lg"
              style={{ background: 'linear-gradient(135deg, hsl(var(--navy)), hsl(var(--navy-light)))' }}
            >
              <Plus className="h-4 w-4" /> Nova mensagem
            </motion.button>
          )}
        </motion.div>
      </div>
    );
  }

  if (type === 'no-conversations') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <motion.div variants={containerVariants} initial="hidden" animate="visible">
          <motion.div variants={itemVariants} className="h-16 w-16 rounded-2xl bg-[#e8472a]/10 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="h-7 w-7 text-[#e8472a]/60" />
          </motion.div>
          <motion.p variants={itemVariants} className="text-[15px] font-medium mb-1 text-foreground">
            Nenhuma conversa ainda
          </motion.p>
          <motion.p variants={itemVariants} className="text-[13px] text-muted-foreground/60 mb-5">
            Comece a se comunicar com sua equipe
          </motion.p>
          {onNewConversation && (
            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onNewConversation}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold text-white transition-colors shadow-md"
              style={{ background: '#e8472a' }}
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
        <motion.div variants={containerVariants} initial="hidden" animate="visible">
          <motion.div variants={itemVariants} className="relative mx-auto mb-5">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/10 to-[hsl(var(--navy))]/5 flex items-center justify-center mx-auto">
              <Send className="h-6 w-6 text-primary/40 -rotate-12" />
            </div>
          </motion.div>
          <motion.p variants={itemVariants} className="text-[15px] font-medium text-foreground mb-1">
            {conversationName ? `Converse com ${conversationName}` : 'Inicie a conversa'}
          </motion.p>
          <motion.p variants={itemVariants} className="text-[13px] text-muted-foreground/60">
            Envie a primeira mensagem para começar
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-3">
          <MessageSquare className="h-5 w-5 text-muted-foreground/40" />
        </div>
        <p className="text-[14px] text-muted-foreground">
          Nenhum resultado para "<span className="font-medium text-foreground">{searchTerm}</span>"
        </p>
      </motion.div>
    </div>
  );
}
