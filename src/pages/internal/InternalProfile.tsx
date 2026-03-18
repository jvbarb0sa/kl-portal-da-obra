import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Mail, Phone, Briefcase, Building2 } from 'lucide-react';

const profileData = {
  name: 'Karla Lima',
  initials: 'KL',
  role: 'Admin',
  company: 'KL Engenharia',
  email: 'karla.lima@klengenharia.com.br',
  phone: '+55 11 99876-5432',
  department: 'Diretoria',
};

const infoItems = [
  { icon: Mail, label: 'E-mail', value: profileData.email },
  { icon: Phone, label: 'Telefone', value: profileData.phone },
  { icon: Briefcase, label: 'Cargo', value: `${profileData.role} · ${profileData.department}` },
  { icon: Building2, label: 'Empresa', value: profileData.company },
];

export default function InternalProfile() {
  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="flex items-center gap-6 p-8">
          <div className="h-20 w-20 rounded-2xl bg-sidebar flex items-center justify-center shrink-0">
            <span className="font-mono text-2xl font-bold text-sidebar-primary-foreground">
              {profileData.initials}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{profileData.name}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {profileData.role} · {profileData.company}
            </p>
          </div>
        </CardContent>
      </Card>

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
    </div>
  );
}
