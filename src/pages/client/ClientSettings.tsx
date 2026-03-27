import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/components/AuthProvider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Building2, Bell, Palette, Globe, Clock, MessageSquare, FileText, Phone, AlertTriangle, Sun, Moon, Monitor } from 'lucide-react';
import { PageHero } from '@/components/PageHero';

export default function ClientSettings() {
  const { toast } = useToast();
  const { profile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.full_name ?? '');

  useEffect(() => {
    if (profile?.full_name) setDisplayName(profile.full_name);
  }, [profile]);
  const [language, setLanguage] = useState('pt-BR');
  const [timezone, setTimezone] = useState('america-sao-paulo');
  const { theme, setTheme } = useTheme();

  const [notifications, setNotifications] = useState({
    updates: true,
    alerts: true,
    documents: false,
    calls: true,
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    toast({ title: 'Configurações salvas', description: 'Suas preferências foram atualizadas.' });
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
        <p className="text-sm text-muted-foreground mt-1">Gerencie suas preferências pessoais.</p>
      </div>

      <Tabs defaultValue="geral" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="geral">
            <Building2 className="h-4 w-4 mr-1.5 hidden sm:block" />Geral
          </TabsTrigger>
          <TabsTrigger value="notificacoes">
            <Bell className="h-4 w-4 mr-1.5 hidden sm:block" />Notificações
          </TabsTrigger>
          <TabsTrigger value="aparencia">
            <Palette className="h-4 w-4 mr-1.5 hidden sm:block" />Aparência
          </TabsTrigger>
        </TabsList>

        {/* GERAL */}
        <TabsContent value="geral" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informações Pessoais</CardTitle>
              <CardDescription>Configure seu nome de exibição e preferências regionais.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="displayName">Nome de Exibição</Label>
                <Input id="displayName" value={displayName} onChange={e => setDisplayName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" />Idioma</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pt-BR">Português (BR)</SelectItem>
                      <SelectItem value="en-US" disabled>English (US) <span className="text-[10px] text-muted-foreground ml-2">em breve!</span></SelectItem>
                      <SelectItem value="es" disabled>Español <span className="text-[10px] text-muted-foreground ml-2">em breve!</span></SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Fuso Horário</Label>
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
              <div className="flex justify-end pt-2">
                <Button onClick={handleSave}>Salvar Alterações</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* NOTIFICAÇÕES */}
        <TabsContent value="notificacoes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Preferências de Notificação</CardTitle>
              <CardDescription>Escolha quais notificações deseja receber por email.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'updates' as const, label: 'Atualizações de projeto', desc: 'Receba avisos quando houver novas atualizações na sua obra.', icon: MessageSquare },
                { key: 'alerts' as const, label: 'Alertas e avisos', desc: 'Notificações sobre prazos e itens importantes.', icon: AlertTriangle },
                { key: 'documents' as const, label: 'Documentos', desc: 'Avisos quando novos documentos forem disponibilizados.', icon: FileText },
                { key: 'calls' as const, label: 'Chamadas', desc: 'Lembretes de chamadas agendadas.', icon: Phone },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between py-2">
                  <div className="flex items-start gap-3">
                    <item.icon className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                  <Switch checked={notifications[item.key]} onCheckedChange={() => toggleNotification(item.key)} />
                </div>
              ))}
            </CardContent>
          </Card>
          <div className="flex justify-end">
            <Button onClick={handleSave}>Salvar Preferências</Button>
          </div>
        </TabsContent>

        {/* APARÊNCIA */}
        <TabsContent value="aparencia" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tema</CardTitle>
              <CardDescription>Personalize a aparência do portal.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'light', label: 'Claro', icon: Sun, desc: 'Tema claro padrão' },
                  { value: 'dark', label: 'Escuro', icon: Moon, desc: 'Menos cansaço visual' },
                  { value: 'system', label: 'Sistema', icon: Monitor, desc: 'Segue o dispositivo' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                      theme === opt.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <opt.icon className={`h-6 w-6 ${theme === opt.value ? 'text-primary' : 'text-muted-foreground'}`} />
                    <span className="text-sm font-medium text-foreground">{opt.label}</span>
                    <span className="text-xs text-muted-foreground text-center">{opt.desc}</span>
                  </button>
                ))}
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={handleSave}>Aplicar Tema</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Help / Tour */}
        <div className="pt-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ajuda</CardTitle>
              <CardDescription>Reveja o tour guiado do portal.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const userId = profile?.id;
                  if (userId) localStorage.removeItem(`client-tour-done-${userId}`);
                  window.dispatchEvent(new Event('restart-client-tour'));
                  toast({ title: 'Tour reiniciado' });
                }}
              >
                Refazer tour guiado
              </Button>
            </CardContent>
          </Card>
        </div>
      </Tabs>
    </div>
  );
}
