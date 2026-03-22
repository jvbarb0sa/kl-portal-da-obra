import { useState, useRef, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Building2, Bell, Palette, Plug, Upload, Globe, Clock, Mail, Smartphone, MessageSquare, FileText, Phone, AlertTriangle, Sun, Moon, Monitor, Loader2 } from 'lucide-react';

export default function InternalSettings() {
  const { toast } = useToast();
  const [companyName, setCompanyName] = useState('KL Engenharia Elétrica LTDA');
  const [timezone, setTimezone] = useState('america-sao-paulo');
  const [language, setLanguage] = useState('pt-BR');
  const { theme, setTheme } = useTheme();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const { data } = supabase.storage.from('company-assets').getPublicUrl('logo');
    // Check if file actually exists by fetching it
    fetch(data.publicUrl, { method: 'HEAD' }).then(res => {
      if (res.ok) setLogoUrl(data.publicUrl + '?t=' + Date.now());
    }).catch(() => {});
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { error } = await supabase.storage.from('company-assets').upload('logo', file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('company-assets').getPublicUrl('logo');
      setLogoUrl(data.publicUrl + '?t=' + Date.now());
      toast({ title: 'Logo atualizado', description: 'A logo da empresa foi alterada com sucesso.' });
    } catch (err: any) {
      toast({ title: 'Erro ao enviar logo', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    emailAlerts: true,
    emailDocuments: false,
    emailCalls: true,
    pushUpdates: true,
    pushAlerts: true,
    pushDocuments: false,
    pushCalls: false,
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    toast({ title: 'Configurações salvas', description: 'Suas alterações foram aplicadas com sucesso.' });
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
        <p className="text-sm text-muted-foreground mt-1">Gerencie as configurações da sua conta e empresa.</p>
      </div>

      <Tabs defaultValue="geral" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="geral" className="text-xs sm:text-sm">
            <Building2 className="h-4 w-4 mr-1.5 hidden sm:block" />Geral
          </TabsTrigger>
          <TabsTrigger value="notificacoes" className="text-xs sm:text-sm">
            <Bell className="h-4 w-4 mr-1.5 hidden sm:block" />Notificações
          </TabsTrigger>
          <TabsTrigger value="aparencia" className="text-xs sm:text-sm">
            <Palette className="h-4 w-4 mr-1.5 hidden sm:block" />Aparência
          </TabsTrigger>
          <TabsTrigger value="integracoes" className="text-xs sm:text-sm">
            <Plug className="h-4 w-4 mr-1.5 hidden sm:block" />Integrações
          </TabsTrigger>
        </TabsList>

        {/* GERAL */}
        <TabsContent value="geral" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informações da Empresa</CardTitle>
              <CardDescription>Dados gerais da sua empresa exibidos no sistema.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="companyName">Nome da Empresa</Label>
                <Input id="companyName" value={companyName} onChange={e => setCompanyName(e.target.value)} />
              </div>
                <div className="space-y-2">
                  <Label>Logo da Empresa</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-lg bg-muted flex items-center justify-center border border-border overflow-hidden">
                      {logoUrl ? (
                        <img src={logoUrl} alt="Logo da empresa" className="h-full w-full object-cover" />
                      ) : (
                        <Building2 className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                    <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                      {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                      {uploading ? 'Enviando...' : 'Alterar Logo'}
                    </Button>
                  </div>
                </div>
              <Separator />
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
                      <SelectItem value="america-belem">América/Belém (GMT-3)</SelectItem>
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
              <CardTitle className="text-lg flex items-center gap-2"><Mail className="h-5 w-5" />Notificações por Email</CardTitle>
              <CardDescription>Escolha quais notificações deseja receber por email.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'emailUpdates' as const, label: 'Atualizações de projeto', desc: 'Receba emails quando houver novas atualizações nos seus projetos.', icon: MessageSquare },
                { key: 'emailAlerts' as const, label: 'Alertas e avisos', desc: 'Notificações sobre prazos, riscos e itens que precisam de atenção.', icon: AlertTriangle },
                { key: 'emailDocuments' as const, label: 'Documentos', desc: 'Avisos quando novos documentos forem enviados ou atualizados.', icon: FileText },
                { key: 'emailCalls' as const, label: 'Chamadas', desc: 'Lembretes e resumos de chamadas agendadas.', icon: Phone },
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

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><Smartphone className="h-5 w-5" />Notificações Push</CardTitle>
              <CardDescription>Notificações no navegador e dispositivo móvel.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'pushUpdates' as const, label: 'Atualizações de projeto', desc: 'Push para novas atualizações.' },
                { key: 'pushAlerts' as const, label: 'Alertas e avisos', desc: 'Push para prazos e riscos.' },
                { key: 'pushDocuments' as const, label: 'Documentos', desc: 'Push para novos documentos.' },
                { key: 'pushCalls' as const, label: 'Chamadas', desc: 'Push para chamadas agendadas.' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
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
              <CardDescription>Personalize a aparência do sistema.</CardDescription>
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

        {/* INTEGRAÇÕES */}
        <TabsContent value="integracoes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Integrações Disponíveis</CardTitle>
              <CardDescription>Conecte ferramentas externas ao seu painel.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { name: 'WhatsApp Business', desc: 'Envie atualizações e alertas diretamente pelo WhatsApp.', status: 'soon' },
                { name: 'Email SMTP', desc: 'Configure seu próprio servidor de email para notificações.', status: 'soon' },
                { name: 'Google Calendar', desc: 'Sincronize chamadas e prazos com seu calendário.', status: 'soon' },
                { name: 'Slack', desc: 'Receba notificações no canal da sua equipe.', status: 'soon' },
              ].map(integration => (
                <div key={integration.name} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{integration.name}</p>
                    <p className="text-xs text-muted-foreground">{integration.desc}</p>
                  </div>
                  <Badge variant="secondary" className="text-xs">Em breve</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
