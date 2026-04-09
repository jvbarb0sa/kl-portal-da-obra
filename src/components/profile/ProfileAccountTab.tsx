import { Button } from '@/components/ui/button';
import { Camera, Pencil } from 'lucide-react';

interface ProfileAccountTabProps {
  profileName: string;
  profileEmail: string;
  profilePhone: string;
  profileTitle: string;
  profileAvatar: string | null;
  initials: string;
  onEditOpen: () => void;
}

const companyData = {
  name: 'Almeida Incorporações',
  cnpj: '98.765.432/0001-10',
  contact: 'contato@almeidainc.com.br',
};

export function ProfileAccountTab({
  profileName, profileEmail, profilePhone, profileTitle, profileAvatar, initials, onEditOpen,
}: ProfileAccountTabProps) {
  return (
    <div className="space-y-6">
      {/* Foto de perfil */}
      <SectionCard>
        <SectionRow
          left={
            <div>
              <SectionTitle>Foto de perfil</SectionTitle>
              <p className="text-muted-foreground text-[13px] mt-1">Envie a foto do seu perfil.</p>
              <p className="text-muted-foreground/70 text-xs mt-0.5">JPG ou PNG. Máx. 1MB. Ideal: 250×250px.</p>
            </div>
          }
          right={
            <div className="flex items-center gap-4">
              <button type="button" onClick={onEditOpen} className="relative shrink-0 group cursor-pointer" style={{ width: 72, height: 72 }}>
                <div className="w-full h-full overflow-hidden flex items-center justify-center rounded-[6px] border-2 border-border">
                  {profileAvatar ? (
                    <img src={profileAvatar} alt={profileName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-navy">
                      <span className="font-mono text-base font-semibold text-white">{initials}</span>
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 rounded-[6px] bg-foreground/30">
                  <Camera className="h-5 w-5 text-white" />
                </div>
              </button>
              <Button variant="outline" size="sm" onClick={onEditOpen}>
                <Camera className="h-3.5 w-3.5 mr-1.5" />Alterar foto
              </Button>
            </div>
          }
        />
      </SectionCard>

      {/* Informações pessoais */}
      <SectionCard>
        <div className="flex items-center justify-between mb-5">
          <SectionTitle>Informações pessoais</SectionTitle>
          <Button variant="outline" size="sm" onClick={onEditOpen}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />Editar informações
          </Button>
        </div>
        <div className="space-y-0">
          <InfoRow label="Nome completo" value={profileName} />
          <InfoRow label="Telefone" value={profilePhone || '-'} />
          <InfoRow label="E-mail" value={profileEmail} />
          <InfoRow label="Cargo" value={profileTitle || '-'} last />
        </div>
      </SectionCard>

      {/* Informações da empresa */}
      <SectionCard>
        <div className="flex items-center justify-between mb-5">
          <SectionTitle>Informações da empresa</SectionTitle>
          <Button variant="outline" size="sm" disabled>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />Editar informações
          </Button>
        </div>
        <div className="space-y-0">
          <InfoRow label="Empresa" value={companyData.name} />
          <InfoRow label="CNPJ" value={companyData.cnpj} />
          <InfoRow label="Contato" value={companyData.contact} last />
        </div>
      </SectionCard>
    </div>
  );
}

export function SectionCard({ children }: { children: React.ReactNode }) {
  return <div className="bg-card border border-border rounded-[6px] p-6">{children}</div>;
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <p className="text-base font-semibold text-foreground">{children}</p>;
}

export function SectionRow({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex-1">{left}</div>
      <div className="shrink-0">{right}</div>
    </div>
  );
}

export function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-3 ${last ? '' : 'border-b border-border/50'}`}>
      <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}
