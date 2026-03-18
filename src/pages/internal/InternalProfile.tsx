import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Phone, Briefcase, Building2, Lock, Pencil, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const initialProfile = {
  name: 'Karla Lima',
  initials: 'KL',
  role: 'Admin',
  company: 'KL Engenharia',
  email: 'karla.lima@klengenharia.com.br',
  phone: '+55 11 99876-5432',
  department: 'Diretoria',
};

export default function InternalProfile() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile state
  const [profile, setProfile] = useState(initialProfile);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editEmail, setEditEmail] = useState(profile.email);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editAvatarPreview, setEditAvatarPreview] = useState<string | null>(null);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleStartEditing = () => {
    setEditName(profile.name);
    setEditEmail(profile.email);
    setEditPhone(profile.phone);
    setEditAvatarPreview(avatarPreview);
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    setEditAvatarPreview(null);
    setIsEditing(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) {
      toast({ title: 'Nome e e-mail são obrigatórios', variant: 'destructive' });
      return;
    }
    const initials = editName.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    setProfile(prev => ({ ...prev, name: editName.trim(), email: editEmail.trim(), phone: editPhone.trim(), initials }));
    if (editAvatarPreview) setAvatarPreview(editAvatarPreview);
    setIsEditing(false);
    toast({ title: 'Perfil atualizado com sucesso' });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({ title: 'Preencha todos os campos', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: 'A nova senha deve ter pelo menos 6 caracteres', variant: 'destructive' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: 'As senhas não coincidem', variant: 'destructive' });
      return;
    }
    toast({ title: 'Senha alterada com sucesso' });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const currentAvatar = isEditing ? (editAvatarPreview ?? avatarPreview) : avatarPreview;

  const infoItems = [
    { icon: Mail, label: 'E-mail', value: profile.email },
    { icon: Phone, label: 'Telefone', value: profile.phone },
    { icon: Briefcase, label: 'Cargo', value: `${profile.role} · ${profile.department}` },
    { icon: Building2, label: 'Empresa', value: profile.company },
  ];

  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="flex items-center gap-6 p-8">
          <div className="h-20 w-20 rounded-2xl bg-sidebar flex items-center justify-center shrink-0 overflow-hidden">
            {currentAvatar ? (
              <img src={currentAvatar} alt={profile.name} className="h-full w-full object-cover" />
            ) : (
              <span className="font-mono text-2xl font-bold text-sidebar-primary-foreground">
                {profile.initials}
              </span>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-foreground">{profile.name}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {profile.role} · {profile.company}
            </p>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={handleStartEditing}>
              <Pencil className="h-4 w-4 mr-1" />
              Editar
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Edit Profile */}
      {isEditing && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Pencil className="h-4 w-4" />
              Editar Perfil
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-5">
              {/* Avatar upload */}
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="relative h-16 w-16 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0 group border-2 border-dashed border-border hover:border-primary transition-colors"
                >
                  {editAvatarPreview ?? avatarPreview ? (
                    <img src={(editAvatarPreview ?? avatarPreview)!} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Camera className="h-5 w-5 text-muted-foreground" />
                  )}
                  <div className="absolute inset-0 bg-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full">
                    <Camera className="h-5 w-5 text-background" />
                  </div>
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                <p className="text-xs text-muted-foreground">Clique para alterar a foto</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-name">Nome</Label>
                <Input id="edit-name" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Seu nome" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">E-mail</Label>
                <Input id="edit-email" type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} placeholder="seu@email.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Telefone</Label>
                <Input id="edit-phone" type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+55 11 99999-9999" />
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={handleCancelEditing}>Cancelar</Button>
                <Button type="submit" className="flex-1">Salvar</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Informações</CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {infoItems.map((item, i) => (
            <div key={item.label}>
              {i > 0 && <Separator />}
              <div className="flex items-center gap-4 py-4">
                <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <item.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium text-foreground">{item.value}</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Alterar Senha */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Alterar Senha
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Senha atual</Label>
              <Input id="current-password" type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">Nova senha</Label>
              <Input id="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar nova senha</Label>
              <Input id="confirm-password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <Button type="submit" className="w-full">Alterar Senha</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
