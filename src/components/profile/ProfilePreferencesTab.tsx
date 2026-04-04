import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Bell, Clock, Globe, Mail, Moon, Monitor, Smartphone, Sun } from 'lucide-react';
import { SectionCard, SectionTitle } from './ProfileAccountTab';

interface ProfilePreferencesTabProps {
  theme: string | undefined;
  setTheme: (t: string) => void;
  language: string;
  setLanguage: (v: string) => void;
  timezone: string;
  setTimezone: (v: string) => void;
  dailySummary: boolean;
  setDailySummary: (v: boolean) => void;
  notifications: { push: boolean; sms: boolean; email: boolean };
  setNotifications: React.Dispatch<React.SetStateAction<{ push: boolean; sms: boolean; email: boolean }>>;
}

export function ProfilePreferencesTab({
  theme, setTheme, language, setLanguage, timezone, setTimezone,
  dailySummary, setDailySummary, notifications, setNotifications,
}: ProfilePreferencesTabProps) {
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      {/* Geral */}
      <SectionCard>
        <SectionTitle>Geral</SectionTitle>
        <p className="text-muted-foreground text-[13px] mt-1 mb-5">Configurações gerais da sua conta.</p>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Resumo diário</p>
              <p className="text-xs text-muted-foreground/70">Receba um resumo diário por email.</p>
            </div>
            <Switch checked={dailySummary} onCheckedChange={setDailySummary} />
          </div>
          <div className="h-px bg-border/50" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Globe className="h-3.5 w-3.5" />Idioma</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt-BR">Português (BR)</SelectItem>
                  <SelectItem value="en-US" disabled>English (US)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Clock className="h-3.5 w-3.5" />Fuso horário</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="america-sao-paulo">América/São Paulo (GMT-3)</SelectItem>
                  <SelectItem value="america-manaus">América/Manaus (GMT-4)</SelectItem>
                  <SelectItem value="america-fortaleza">América/Fortaleza (GMT-3)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Notificações */}
      <SectionCard>
        <SectionTitle>Notificações</SectionTitle>
        <p className="text-muted-foreground text-[13px] mt-1 mb-5">Escolha como deseja ser notificado.</p>
        {([
          { key: 'push' as const, label: 'Notificações Push', desc: 'Receba alertas em tempo real no navegador e dispositivo.', icon: Bell, disabled: false, comingSoon: false },
          { key: 'sms' as const, label: 'SMS', desc: 'Alertas por mensagem de texto para eventos críticos.', icon: Smartphone, disabled: true, comingSoon: true },
          { key: 'email' as const, label: 'E-mail', desc: 'Resumos e notificações importantes por email.', icon: Mail, disabled: false, comingSoon: false },
        ]).map((item, i, arr) => (
          <div key={item.key}>
            <div className="flex items-center justify-between py-3.5">
              <div className="flex items-center gap-3">
                <item.icon className={`h-4 w-4 ${item.disabled ? 'text-muted-foreground/40' : 'text-muted-foreground'}`} />
                <div>
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium ${item.disabled ? 'text-muted-foreground/60' : 'text-foreground'}`}>{item.label}</p>
                    {item.comingSoon && <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-medium">Em breve</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground/70">{item.desc}</p>
                </div>
              </div>
              <Switch
                checked={notifications[item.key]}
                onCheckedChange={checked => setNotifications(prev => ({ ...prev, [item.key]: checked }))}
                disabled={item.disabled}
              />
            </div>
            {i < arr.length - 1 && <div className="h-px bg-border/50" />}
          </div>
        ))}
      </SectionCard>

      {/* Aparência */}
      <SectionCard>
        <SectionTitle>Aparência</SectionTitle>
        <p className="text-muted-foreground text-[13px] mt-1 mb-5">Personalize o tema do portal.</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: 'light', label: 'Claro', icon: Sun },
            { value: 'dark', label: 'Escuro', icon: Moon },
            { value: 'system', label: 'Sistema', icon: Monitor },
          ].map(opt => (
            <button
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              className={`flex flex-col items-center gap-2 p-4 rounded-[6px] transition-colors cursor-pointer border-2 ${
                theme === opt.value
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-card'
              }`}
            >
              <opt.icon className={`h-5 w-5 ${theme === opt.value ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className={`text-[13px] font-medium ${theme === opt.value ? 'text-primary' : 'text-foreground'}`}>{opt.label}</span>
            </button>
          ))}
        </div>
      </SectionCard>

      <div className="flex justify-end">
        <Button onClick={() => toast({ title: 'Preferências salvas' })}>Salvar preferências</Button>
      </div>
    </div>
  );
}
