import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Download, Smartphone, Share, MoreVertical, PlusSquare,
  ArrowDown, CheckCircle2, Wifi, WifiOff, Bell, Shield,
  ChevronRight, Monitor, Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function InstallPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'desktop'>('desktop');

  useEffect(() => {
    // Detect platform
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setPlatform('ios');
    } else if (/android/.test(ua)) {
      setPlatform('android');
    } else {
      setPlatform('desktop');
    }

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Listen for install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);

    // Listen for successful install
    window.addEventListener('appinstalled', () => setIsInstalled(true));

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  }

  const benefits = [
    { icon: Zap, title: 'Acesso instantâneo', desc: 'Abre direto da tela inicial, sem navegador' },
    { icon: WifiOff, title: 'Funciona offline', desc: 'Dados recentes ficam disponíveis sem internet' },
    { icon: Bell, title: 'Notificações', desc: 'Receba alertas de aprovações e prazos' },
    { icon: Shield, title: 'Seguro', desc: 'Seus dados continuam protegidos com autenticação' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[hsl(var(--navy))] to-[hsl(var(--navy))/0.85]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.15),transparent_70%)]" />
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="relative max-w-2xl mx-auto px-6 py-16 md:py-24 text-center"
        >
          <motion.div variants={fadeUp} className="flex justify-center mb-6">
            <div className="h-20 w-20 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-xl">
              <img src="/pwa-192x192.png" alt="KL Control" className="h-14 w-14 rounded-xl" />
            </div>
          </motion.div>

          <motion.h1 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-white mb-3">
            Instale o KL Control
          </motion.h1>
          <motion.p variants={fadeUp} className="text-base md:text-lg text-white/70 mb-8 max-w-md mx-auto">
            Acesse suas obras direto da tela inicial. Funciona como um app nativo, sem precisar da App Store.
          </motion.p>

          {isInstalled ? (
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-chart-2/20 text-chart-2 px-5 py-3 rounded-lg text-sm font-semibold">
              <CheckCircle2 className="h-5 w-5" />
              App já instalado!
            </motion.div>
          ) : deferredPrompt ? (
            <motion.div variants={fadeUp}>
              <Button
                onClick={handleInstall}
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-base font-semibold shadow-xl shadow-primary/25"
              >
                <Download className="h-5 w-5 mr-2" />
                Instalar agora
              </Button>
            </motion.div>
          ) : (
            <motion.div variants={fadeUp}>
              <Badge variant="outline" className="border-white/30 text-white/80 px-4 py-1.5 text-xs">
                <Smartphone className="h-3.5 w-3.5 mr-1.5" />
                Siga os passos abaixo para instalar
              </Badge>
            </motion.div>
          )}
        </motion.div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12 space-y-12">
        {/* Benefits */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
        >
          <motion.h2 variants={fadeUp} className="text-lg font-semibold text-foreground mb-6 text-center">
            Por que instalar?
          </motion.h2>
          <div className="grid grid-cols-2 gap-3">
            {benefits.map((b) => (
              <motion.div key={b.title} variants={fadeUp}>
                <Card className="p-4 h-full border-border/50 hover:border-border transition-colors">
                  <b.icon className="h-5 w-5 text-primary mb-2" />
                  <p className="text-sm font-semibold text-foreground">{b.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{b.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Platform tabs */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
        >
          <motion.h2 variants={fadeUp} className="text-lg font-semibold text-foreground mb-6 text-center">
            Como instalar
          </motion.h2>

          {/* Platform selector */}
          <motion.div variants={fadeUp} className="flex justify-center gap-2 mb-8">
            {[
              { key: 'ios' as const, label: 'iPhone / iPad', icon: '🍎' },
              { key: 'android' as const, label: 'Android', icon: '🤖' },
              { key: 'desktop' as const, label: 'Desktop', icon: '💻' },
            ].map((p) => (
              <button
                key={p.key}
                onClick={() => setPlatform(p.key)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  platform === p.key
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-muted text-muted-foreground hover:bg-accent'
                )}
              >
                <span className="mr-1.5">{p.icon}</span>
                {p.label}
              </button>
            ))}
          </motion.div>

          {/* iOS Instructions */}
          {platform === 'ios' && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="space-y-4"
            >
              <StepCard
                step={1}
                icon={<Share className="h-5 w-5" />}
                title="Toque no botão Compartilhar"
                description='No Safari, toque no ícone de compartilhar (quadrado com seta para cima) na barra inferior do navegador.'
              />
              <StepCard
                step={2}
                icon={<PlusSquare className="h-5 w-5" />}
                title='"Adicionar à Tela de Início"'
                description="Role as opções para baixo e toque em 'Adicionar à Tela de Início'. O ícone do KL Control será adicionado."
              />
              <StepCard
                step={3}
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="Confirme e pronto!"
                description="Toque em 'Adicionar' no canto superior direito. O app aparecerá na sua tela inicial como qualquer outro aplicativo."
              />

              <div className="bg-status-warning/5 border border-status-warning/20 rounded-lg p-4 mt-4">
                <p className="text-xs text-status-warning font-medium">
                  ⚠️ Importante: Use o <strong>Safari</strong> para instalar. Outros navegadores no iOS (Chrome, Firefox) não suportam a instalação de PWAs.
                </p>
              </div>
            </motion.div>
          )}

          {/* Android Instructions */}
          {platform === 'android' && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="space-y-4"
            >
              {deferredPrompt ? (
                <motion.div variants={fadeUp}>
                  <Card className="p-6 text-center border-primary/30 bg-primary/[0.03]">
                    <Download className="h-10 w-10 text-primary mx-auto mb-3" />
                    <p className="text-sm font-semibold text-foreground mb-3">
                      Instalação rápida disponível!
                    </p>
                    <Button onClick={handleInstall} className="bg-primary hover:bg-primary/90">
                      <Download className="h-4 w-4 mr-2" />
                      Instalar KL Control
                    </Button>
                  </Card>
                </motion.div>
              ) : (
                <>
                  <StepCard
                    step={1}
                    icon={<MoreVertical className="h-5 w-5" />}
                    title="Abra o menu do navegador"
                    description='No Chrome, toque nos três pontos (⋮) no canto superior direito da tela.'
                  />
                  <StepCard
                    step={2}
                    icon={<PlusSquare className="h-5 w-5" />}
                    title='"Adicionar à tela inicial"'
                    description="Toque em 'Adicionar à tela inicial' ou 'Instalar aplicativo' no menu que aparecer."
                  />
                  <StepCard
                    step={3}
                    icon={<CheckCircle2 className="h-5 w-5" />}
                    title="Confirme a instalação"
                    description="Toque em 'Instalar' no popup. O app será adicionado à sua tela inicial e funcionará como um app nativo."
                  />
                </>
              )}
            </motion.div>
          )}

          {/* Desktop Instructions */}
          {platform === 'desktop' && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="space-y-4"
            >
              {deferredPrompt ? (
                <motion.div variants={fadeUp}>
                  <Card className="p-6 text-center border-primary/30 bg-primary/[0.03]">
                    <Monitor className="h-10 w-10 text-primary mx-auto mb-3" />
                    <p className="text-sm font-semibold text-foreground mb-3">
                      Instalação disponível!
                    </p>
                    <Button onClick={handleInstall} className="bg-primary hover:bg-primary/90">
                      <Download className="h-4 w-4 mr-2" />
                      Instalar KL Control
                    </Button>
                  </Card>
                </motion.div>
              ) : (
                <>
                  <StepCard
                    step={1}
                    icon={<Monitor className="h-5 w-5" />}
                    title="Procure o ícone de instalar"
                    description='No Chrome, clique no ícone de instalar (⊕) na barra de endereço, ao lado da URL.'
                  />
                  <StepCard
                    step={2}
                    icon={<Download className="h-5 w-5" />}
                    title="Clique em Instalar"
                    description="Confirme clicando em 'Instalar' no popup. O app abrirá em sua própria janela."
                  />
                  <StepCard
                    step={3}
                    icon={<CheckCircle2 className="h-5 w-5" />}
                    title="Acesse quando quiser"
                    description="O KL Control ficará disponível nos seus aplicativos e poderá ser fixado na barra de tarefas."
                  />
                </>
              )}
            </motion.div>
          )}
        </motion.section>

        {/* Offline info */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <Card className="p-6 border-border/50">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-chart-2/10 flex items-center justify-center shrink-0">
                <Wifi className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-1">Como funciona o modo offline?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Quando você está conectado, o app armazena automaticamente os dados mais recentes (projetos, etapas, custos). 
                  Se você perder a conexão no canteiro, poderá consultar essas informações normalmente. 
                  Quando a internet voltar, tudo é sincronizado automaticamente.
                </p>
              </div>
            </div>
          </Card>
        </motion.section>

        {/* Back to app */}
        <div className="text-center pb-8">
          <a
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
          >
            Ir para o app
            <ChevronRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

function StepCard({ step, icon, title, description }: {
  step: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <motion.div variants={fadeUp}>
      <Card className="p-4 flex items-start gap-4 border-border/50 hover:border-border transition-colors">
        <div className="relative">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            {icon}
          </div>
          <span className="absolute -top-1.5 -left-1.5 h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
            {step}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
        </div>
      </Card>
    </motion.div>
  );
}
