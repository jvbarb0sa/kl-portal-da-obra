import type { Client, TeamMember, Project, Stage, Update, Comment, ProjectDocument, Call, Cost, TimelineEntry } from '@/types';

export const clients: Client[] = [
  { id: 'c1', name: 'Ricardo Almeida', company: 'Almeida Incorporações', cnpj: '12.345.678/0001-90', email: 'ricardo@almeida.com.br', phone: '(11) 99812-3456' },
  { id: 'c2', name: 'Fernanda Costa', company: 'Costa & Filhos Ltda', cnpj: '98.765.432/0001-10', email: 'fernanda@costafilhos.com.br', phone: '(21) 98765-4321' },
  { id: 'c3', name: 'Marcos Oliveira', company: 'Oliveira Empreendimentos', cnpj: '11.222.333/0001-44', email: 'marcos@oliveira.com.br' },
];

export const teamMembers: TeamMember[] = [
  { id: 't1', name: 'Ana Beatriz Silva', role: 'Gerente de Projetos', email: 'ana@kl.com.br' },
  { id: 't2', name: 'Carlos Eduardo', role: 'Engenheiro Civil', email: 'carlos@kl.com.br' },
  { id: 't3', name: 'Juliana Martins', role: 'Arquiteta', email: 'juliana@kl.com.br' },
  { id: 't4', name: 'Pedro Henrique', role: 'Mestre de Obras', email: 'pedro@kl.com.br' },
  { id: 't5', name: 'Luciana Rocha', role: 'Engenheira Elétrica', email: 'luciana@kl.com.br' },
  { id: 't6', name: 'Roberto Nascimento', role: 'Compras', email: 'roberto@kl.com.br' },
];

export const projects: Project[] = [
  {
    id: 'p1', name: 'Ed. Aurora Tower', clientId: 'c1', status: 'active',
    currentStageId: 's3', startDate: '2025-03-01', deadline: '2026-09-30',
    budget: 840000, spent: 412000, description: 'Edifício residencial de 12 andares com 48 unidades no bairro Vila Madalena.',
    address: 'Rua Harmonia, 450 — Vila Madalena, SP',
  },
  {
    id: 'p2', name: 'Res. Parque Verde', clientId: 'c2', status: 'cooling',
    currentStageId: 's6', startDate: '2025-06-15', deadline: '2027-01-31',
    budget: 620000, spent: 178000, description: 'Condomínio horizontal com 24 casas e área de lazer completa.',
    address: 'Av. das Nações, 1200 — Alphaville, SP',
  },
  {
    id: 'p3', name: 'Galpão Industrial SP', clientId: 'c3', status: 'risk',
    currentStageId: 's9', startDate: '2025-01-10', deadline: '2026-04-30',
    budget: 1200000, spent: 890000, description: 'Galpão logístico de 5.000m² com docas e escritórios.',
    address: 'Rod. Anhanguera, km 42 — Cajamar, SP',
  },
  {
    id: 'p4', name: 'Retrofit Cj. Comercial', clientId: 'c1', status: 'active',
    currentStageId: 's12', startDate: '2025-08-01', deadline: '2026-02-28',
    budget: 380000, spent: 340000, description: 'Reforma e modernização de conjunto comercial de 8 salas.',
    address: 'Rua Augusta, 2200 — Jardins, SP',
  },
];

export const stages: Stage[] = [
  // Aurora Tower (p1)
  { id: 's1', projectId: 'p1', name: 'Fundação', order: 1, status: 'completed', leaderId: 't2', memberIds: ['t4'], startDate: '2025-03-01', endDate: '2025-05-15', progress: 100, checklist: [
    { id: 'cl1', label: 'Escavação concluída', completed: true },
    { id: 'cl2', label: 'Concretagem das sapatas', completed: true },
    { id: 'cl3', label: 'Impermeabilização', completed: true },
  ] },
  { id: 's2', projectId: 'p1', name: 'Estrutura', order: 2, status: 'completed', leaderId: 't2', memberIds: ['t4'], startDate: '2025-05-16', endDate: '2025-10-30', progress: 100, checklist: [
    { id: 'cl4', label: 'Formas e armações', completed: true },
    { id: 'cl5', label: 'Concretagem dos pilares', completed: true },
    { id: 'cl6', label: 'Lajes concretadas', completed: true },
    { id: 'cl7', label: 'Desforma e cura', completed: true },
  ] },
  { id: 's3', projectId: 'p1', name: 'Alvenaria e Vedação', order: 3, status: 'in_progress', leaderId: 't4', memberIds: ['t2'], startDate: '2025-11-01', endDate: '2026-03-15', progress: 65, checklist: [
    { id: 'cl8', label: 'Marcação de alvenaria', completed: true },
    { id: 'cl9', label: 'Elevação até 6º andar', completed: true },
    { id: 'cl10', label: 'Elevação 7º ao 10º andar', completed: false },
    { id: 'cl11', label: 'Vergas e contravergas', completed: false },
  ] },
  { id: 's4', projectId: 'p1', name: 'Instalações', order: 4, status: 'pending', leaderId: 't5', memberIds: ['t2'], startDate: '2026-03-16', endDate: '2026-06-30', progress: 0 },
  { id: 's5', projectId: 'p1', name: 'Acabamento', order: 5, status: 'pending', leaderId: 't3', memberIds: ['t4'], startDate: '2026-07-01', endDate: '2026-09-30', progress: 0 },
  // Parque Verde (p2)
  { id: 's6', projectId: 'p2', name: 'Terraplanagem', order: 1, status: 'in_progress', leaderId: 't4', memberIds: ['t2'], startDate: '2025-06-15', endDate: '2025-09-30', progress: 45 },
  { id: 's7', projectId: 'p2', name: 'Infraestrutura', order: 2, status: 'pending', leaderId: 't2', memberIds: ['t5'], startDate: '2025-10-01', endDate: '2026-03-31', progress: 0 },
  { id: 's8', projectId: 'p2', name: 'Construção Casas', order: 3, status: 'pending', leaderId: 't4', memberIds: ['t3', 't2'], startDate: '2026-04-01', endDate: '2027-01-31', progress: 0 },
  // Galpão Industrial (p3)
  { id: 's9', projectId: 'p3', name: 'Estrutura Metálica', order: 1, status: 'in_progress', leaderId: 't2', memberIds: ['t4'], startDate: '2025-01-10', endDate: '2025-08-30', progress: 85 },
  { id: 's10', projectId: 'p3', name: 'Cobertura e Fechamento', order: 2, status: 'pending', leaderId: 't4', memberIds: [], startDate: '2025-09-01', endDate: '2025-12-31', progress: 0 },
  { id: 's11', projectId: 'p3', name: 'Piso e Docas', order: 3, status: 'pending', leaderId: 't2', memberIds: [], startDate: '2026-01-01', endDate: '2026-04-30', progress: 0 },
  // Retrofit (p4)
  { id: 's12', projectId: 'p4', name: 'Demolição e Preparação', order: 1, status: 'completed', leaderId: 't4', memberIds: [], startDate: '2025-08-01', endDate: '2025-09-15', progress: 100 },
  { id: 's13', projectId: 'p4', name: 'Reforma Estrutural', order: 2, status: 'completed', leaderId: 't2', memberIds: ['t4'], startDate: '2025-09-16', endDate: '2025-12-15', progress: 100 },
  { id: 's14', projectId: 'p4', name: 'Acabamento e Entrega', order: 3, status: 'in_progress', leaderId: 't3', memberIds: ['t5'], startDate: '2025-12-16', endDate: '2026-02-28', progress: 91 },
];

export const updates: Update[] = [
  { id: 'u1', projectId: 'p1', stageId: 's3', title: 'Alvenaria 6º andar concluída', content: 'Concluímos a alvenaria do 6º andar. Equipe segue para o 7º andar na próxima semana.', createdAt: '2026-03-15T10:30:00', authorId: 't4', isClientVisible: true },
  { id: 'u2', projectId: 'p1', stageId: 's3', title: 'Atraso na entrega de blocos', content: 'Fornecedor comunicou atraso de 5 dias na entrega de blocos cerâmicos. Impacto sendo avaliado.', createdAt: '2026-03-12T14:00:00', authorId: 't2', isClientVisible: false },
  { id: 'u3', projectId: 'p1', stageId: 's3', title: 'Inspeção estrutural aprovada', content: 'Laudo de inspeção estrutural aprovado sem ressalvas. Documentação anexada.', createdAt: '2026-03-08T09:00:00', authorId: 't2', isClientVisible: true },
  { id: 'u4', projectId: 'p3', stageId: 's9', title: 'Montagem atrasada — risco de prazo', content: 'A montagem da estrutura metálica está 15 dias atrasada devido a problemas com a fundação. Risco de impactar o prazo final.', createdAt: '2026-03-14T16:00:00', authorId: 't2', isClientVisible: true },
  { id: 'u5', projectId: 'p3', stageId: 's9', title: 'Nota interna: renegociação com fornecedor', content: 'Estamos renegociando valores com a metalúrgica para compensar custos extras.', createdAt: '2026-03-13T11:00:00', authorId: 't6', isClientVisible: false },
  { id: 'u6', projectId: 'p4', stageId: 's14', title: 'Pintura finalizada', content: 'Pintura de todas as 8 salas foi concluída. Iniciando instalação dos pisos.', createdAt: '2026-03-16T08:30:00', authorId: 't3', isClientVisible: true },
  { id: 'u7', projectId: 'p2', stageId: 's6', title: 'Terraplanagem lote 12-18 iniciada', content: 'Máquinas pesadas mobilizadas para terraplanagem dos lotes 12 a 18.', createdAt: '2026-03-10T07:00:00', authorId: 't4', isClientVisible: true },
];

export const comments: Comment[] = [
  { id: 'cm1', updateId: 'u1', content: 'Ótimo progresso! Quando esperam finalizar o 8º andar?', authorId: 'c1', authorName: 'Ricardo Almeida', createdAt: '2026-03-15T14:00:00' },
  { id: 'cm2', updateId: 'u1', content: 'Previsão para o 8º andar é final de abril.', authorId: 't4', authorName: 'Pedro Henrique', createdAt: '2026-03-15T15:30:00' },
  { id: 'cm3', updateId: 'u4', content: 'Isso vai impactar a data de entrega final?', authorId: 'c3', authorName: 'Marcos Oliveira', createdAt: '2026-03-14T18:00:00' },
];

export const documents: ProjectDocument[] = [
  { id: 'd1', projectId: 'p1', name: 'Contrato Aurora Tower', type: 'contract', url: '#', size: '2.4 MB', uploadedAt: '2025-02-28', uploadedBy: 't1' },
  { id: 'd2', projectId: 'p1', name: 'Projeto Estrutural Rev.3', type: 'technical', url: '#', size: '18.7 MB', uploadedAt: '2025-04-10', uploadedBy: 't2' },
  { id: 'd3', projectId: 'p1', name: 'Laudo Inspeção Mar/2026', type: 'report', url: '#', size: '1.1 MB', uploadedAt: '2026-03-08', uploadedBy: 't2' },
  { id: 'd4', projectId: 'p3', name: 'Contrato Galpão Industrial', type: 'contract', url: '#', size: '3.2 MB', uploadedAt: '2025-01-05', uploadedBy: 't1' },
  { id: 'd5', projectId: 'p3', name: 'Projeto Estrutura Metálica', type: 'technical', url: '#', size: '24.5 MB', uploadedAt: '2025-01-15', uploadedBy: 't2' },
  { id: 'd6', projectId: 'p2', name: 'Contrato Parque Verde', type: 'contract', url: '#', size: '2.8 MB', uploadedAt: '2025-06-10', uploadedBy: 't1' },
  { id: 'd7', projectId: 'p4', name: 'Contrato Retrofit', type: 'contract', url: '#', size: '1.9 MB', uploadedAt: '2025-07-28', uploadedBy: 't1' },
  { id: 'd8', projectId: 'p4', name: 'Projeto Arquitetônico Retrofit', type: 'technical', url: '#', size: '12.3 MB', uploadedAt: '2025-08-05', uploadedBy: 't3' },
];

export const calls: Call[] = [
  { id: 'call1', projectId: 'p1', title: 'Alinhamento mensal', date: '2026-03-20T10:00:00', duration: 45, status: 'scheduled', attendees: ['t1', 't2', 'c1'], notes: 'Revisão do cronograma e orçamento mensal.' },
  { id: 'call2', projectId: 'p1', title: 'Reunião de progresso', date: '2026-02-18T14:00:00', duration: 30, status: 'completed', attendees: ['t1', 't4', 'c1'], notes: 'Discutido o progresso da alvenaria e próximos marcos.' },
  { id: 'call3', projectId: 'p3', title: 'Reunião de risco', date: '2026-03-18T09:00:00', duration: 60, status: 'scheduled', attendees: ['t1', 't2', 't6', 'c3'], notes: 'Discussão sobre atraso e impacto no prazo.' },
  { id: 'call4', projectId: 'p4', title: 'Vistoria final', date: '2026-02-25T11:00:00', status: 'scheduled', attendees: ['t1', 't3', 'c1'] },
];

export const costs: Cost[] = [
  { id: 'cost1', projectId: 'p1', stageId: 's3', description: 'Blocos cerâmicos — lote 3', amount: 45000, category: 'material', date: '2026-03-01', status: 'paid', vendor: 'Cerâmica São Paulo' },
  { id: 'cost2', projectId: 'p1', stageId: 's3', description: 'Mão de obra alvenaria — Mar/26', amount: 68000, category: 'labor', date: '2026-03-05', status: 'approved', vendor: 'Equipe Pedro H.' },
  { id: 'cost3', projectId: 'p1', stageId: 's3', description: 'Argamassa e cimento', amount: 12500, category: 'material', date: '2026-03-10', status: 'pending', vendor: 'Votorantim' },
  { id: 'cost4', projectId: 'p3', stageId: 's9', description: 'Estrutura metálica — parcela 4', amount: 180000, category: 'material', date: '2026-02-28', status: 'paid', vendor: 'MetalSP Ind.' },
  { id: 'cost5', projectId: 'p3', stageId: 's9', description: 'Guindaste — aluguel mensal', amount: 35000, category: 'equipment', date: '2026-03-01', status: 'approved', vendor: 'Locagrua' },
  { id: 'cost6', projectId: 'p4', stageId: 's14', description: 'Piso vinílico', amount: 28000, category: 'material', date: '2026-03-12', status: 'pending', vendor: 'Durafloor' },
  { id: 'cost7', projectId: 'p2', stageId: 's6', description: 'Terraplanagem — máquinas', amount: 95000, category: 'equipment', date: '2025-07-01', status: 'paid', vendor: 'TerraMovel' },
];

// Helper functions
export function getClient(id: string) { return clients.find(c => c.id === id); }
export function getTeamMember(id: string) { return teamMembers.find(t => t.id === id); }
export function getProjectStages(projectId: string) { return stages.filter(s => s.projectId === projectId).sort((a, b) => a.order - b.order); }
export function getProjectUpdates(projectId: string) { return updates.filter(u => u.projectId === projectId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); }
export function getProjectDocuments(projectId: string) { return documents.filter(d => d.projectId === projectId); }
export function getProjectCalls(projectId: string) { return calls.filter(c => c.projectId === projectId); }
export function getProjectCosts(projectId: string) { return costs.filter(c => c.projectId === projectId); }
export function getUpdateComments(updateId: string) { return comments.filter(c => c.updateId === updateId); }
export function getProjectProgress(projectId: string) {
  const projectStages = getProjectStages(projectId);
  if (!projectStages.length) return 0;
  return Math.round(projectStages.reduce((sum, s) => sum + s.progress, 0) / projectStages.length);
}

export function getProjectTimeline(projectId: string): TimelineEntry[] {
  const entries: TimelineEntry[] = [];

  // Updates
  const projectUpdates = getProjectUpdates(projectId);
  for (const u of projectUpdates) {
    entries.push({
      id: `tl-u-${u.id}`,
      projectId,
      type: 'update',
      title: u.title,
      content: u.content,
      createdAt: u.createdAt,
      authorId: u.authorId,
      isClientVisible: u.isClientVisible,
      metadata: { updateId: u.id, stageId: u.stageId },
    });
  }

  // Documents as upload events
  const projectDocs = getProjectDocuments(projectId);
  for (const d of projectDocs) {
    entries.push({
      id: `tl-d-${d.id}`,
      projectId,
      type: 'document',
      title: `Documento enviado: ${d.name}`,
      content: `Arquivo ${d.type} adicionado ao projeto.`,
      createdAt: new Date(d.uploadedAt).toISOString(),
      authorId: d.uploadedBy,
      isClientVisible: true,
      metadata: { documentType: d.type, fileSize: d.size },
    });
  }

  // Calls as events
  const projectCallsList = getProjectCalls(projectId);
  for (const c of projectCallsList) {
    entries.push({
      id: `tl-c-${c.id}`,
      projectId,
      type: 'call',
      title: c.title,
      content: c.notes || 'Sem notas registradas.',
      createdAt: c.date,
      authorId: c.attendees[0] || 't1',
      isClientVisible: true,
      metadata: { callStatus: c.status, callDuration: c.duration, attendees: c.attendees },
    });
  }

  // Completed stages as milestone events
  const projectStages = getProjectStages(projectId);
  for (const s of projectStages) {
    if (s.status === 'completed') {
      entries.push({
        id: `tl-s-${s.id}`,
        projectId,
        type: 'stage_change',
        title: `Etapa concluída: ${s.name}`,
        content: `Etapa "${s.name}" finalizada com 100% de progresso.`,
        createdAt: new Date(s.endDate).toISOString(),
        authorId: s.leaderId,
        isClientVisible: true,
        metadata: { stageId: s.id },
      });
    }
  }

  return entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
