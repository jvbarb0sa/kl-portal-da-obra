import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { useAuth } from '@/components/AuthProvider';
import { PageHero } from '@/components/PageHero';
import { PageSkeleton } from '@/components/PageSkeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings, User, Bell, Moon, Sun, Globe, Shield, ChevronRight } from 'lucide-react';

const container = {
  animate: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

export default function ClientSettings() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { theme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);
  const [notifications, setNotifications] = useState({ push: true, email: true, sms: false });
  const [language, setLanguage] = useState('pt-BR');

  const profileName = profile?.full_name || user?.user_metadata?.full_name || '';
  const profileEmail = user?.email || '';
  const initials = profileName.split(' ').filter(Boolean).map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  if (!ready) return <PageSkeleton variant="profile" />;

  return (
    <motion.div
      className="p-5 md:p-8 space-y-6 max-w-3xl"
      variants={container}
      initial="initial"
      animate="animate"
    >
      <motion.div variants={fadeUp}>
        <PageHero title="Configurações" subtitle="Gerencie suas preferências e conta" icon={<Settings />} />
      </motion.div>

      {/* Profile quick link */}
      <motion.div variants={fadeUp}>
        <Card
          className="cursor-pointer hover:border-foreground/15 hover:-translate-y-[1px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-200 active:scale-[0.985]"
          onClick={() => navigate('/client/profile')}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                {initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{profileName || 'Minha conta'}</p>
                <p className="text-xs text-muted-foreground">{profileEmail}</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </CardContent>
        </Card>
      </motion.div>

      {/* Appearance */}
      <motion.div variants={fadeUp}>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Aparência</h2>
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? <Moon className="h-4 w-4 text-muted-foreground" /> : <Sun className="h-4 w-4 text-muted-foreground" />}
                <Label className="text-sm">Tema escuro</Label>
              </div>
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm">Idioma</Label>
              </div>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[140px] h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt-BR">Português (BR)</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Notifications */}
      <motion.div variants={fadeUp}>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Notificações</h2>
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm">Notificações push</Label>
              </div>
              <Switch
                checked={notifications.push}
                onCheckedChange={(v) => setNotifications(prev => ({ ...prev, push: v }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm">E-mail</Label>
              </div>
              <Switch
                checked={notifications.email}
                onCheckedChange={(v) => setNotifications(prev => ({ ...prev, email: v }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm">SMS</Label>
              </div>
              <Switch
                checked={notifications.sms}
                onCheckedChange={(v) => setNotifications(prev => ({ ...prev, sms: v }))}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Security link */}
      <motion.div variants={fadeUp}>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Segurança</h2>
        <Card
          className="cursor-pointer hover:border-foreground/15 hover:-translate-y-[1px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-200 active:scale-[0.985]"
          onClick={() => navigate('/client/profile')}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Senha e segurança</p>
                <p className="text-xs text-muted-foreground">Alterar senha e gerenciar sessões</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
