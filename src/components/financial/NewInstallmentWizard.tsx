import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import {
  CalendarIcon, ChevronRight, ChevronLeft, Check, CreditCard,
  Ban, FileText, Zap, ArrowRight, Percent, AlertTriangle, Info
} from 'lucide-react';
import type { Installment } from '@/hooks/useProjectFinancial';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingInstallments: Installment[];
  projectId: string;
  budget: number;
  onAdd: (data: any) => void;
  isAdding: boolean;
}

type Step = 'template' | 'details' | 'rules' | 'review';

const TEMPLATES = [
  {
    id: 'custom',
    label: 'Personalizada',
    description: 'Definir valores manualmente',
    icon: <FileText className="h-5 w-5" />,
  },
  {
    id: 'entrada',
    label: 'Entrada',
    description: 'Pagamento inicial do contrato',
    icon: <Zap className="h-5 w-5" />,
    defaults: { description: 'Entrada', blocks_production: true },
  },
  {
    id: 'intermediaria',
    label: 'Intermediária',
    description: 'Parcela durante a execução',
    icon: <ArrowRight className="h-5 w-5" />,
    defaults: { description: 'Parcela intermediária' },
  },
  {
    id: 'final',
    label: 'Parcela Final',
    description: 'Pagamento na entrega da obra',
    icon: <Check className="h-5 w-5" />,
    defaults: { description: 'Parcela final', blocks_delivery: true },
  },
];

const STEPS: { key: Step; label: string }[] = [
  { key: 'template', label: 'Tipo' },
  { key: 'details', label: 'Valores' },
  { key: 'rules', label: 'Regras' },
  { key: 'review', label: 'Revisão' },
];

export function NewInstallmentWizard({ open, onOpenChange, existingInstallments, projectId, budget, onAdd, isAdding }: Props) {
  const [step, setStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [form, setForm] = useState({
    description: '',
    amount: '',
    due_date: undefined as Date | undefined,
    blocks_production: false,
    blocks_delivery: false,
    notes: '',
  });

  const totalExisting = useMemo(
    () => existingInstallments.reduce((s, i) => s + Number(i.amount), 0),
    [existingInstallments]
  );

  const currentAmount = parseFloat(form.amount) || 0;
  const totalAfter = totalExisting + currentAmount;
  const pctOfBudget = budget > 0 ? (currentAmount / budget) * 100 : 0;
  const totalPctAfter = budget > 0 ? (totalAfter / budget) * 100 : 0;
  const remaining = budget - totalExisting;
  const overBudget = totalAfter > budget && budget > 0;

  const stepIndex = STEPS.findIndex(s => s.key === step);

  const resetAndClose = () => {
    setStep('template');
    setSelectedTemplate(null);
    setForm({ description: '', amount: '', due_date: undefined, blocks_production: false, blocks_delivery: false, notes: '' });
    onOpenChange(false);
  };

  const selectTemplate = (id: string) => {
    setSelectedTemplate(id);
    const tmpl = TEMPLATES.find(t => t.id === id);
    if (tmpl && 'defaults' in tmpl && tmpl.defaults) {
      setForm(prev => ({
        ...prev,
        description: tmpl.defaults!.description || prev.description,
        blocks_production: tmpl.defaults!.blocks_production || false,
        blocks_delivery: tmpl.defaults!.blocks_delivery || false,
      }));
    }
    setStep('details');
  };

  const canAdvanceDetails = form.description && form.amount && form.due_date;

  const handleSubmit = () => {
    if (!form.description || !form.amount || !form.due_date) return;
    onAdd({
      project_id: projectId,
      description: form.description,
      amount: parseFloat(form.amount),
      due_date: format(form.due_date, 'yyyy-MM-dd'),
      status: 'pending',
      order: existingInstallments.length,
      blocks_production: form.blocks_production,
      blocks_delivery: form.blocks_delivery,
      notes: form.notes || null,
    });
    resetAndClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) resetAndClose(); }}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden">
        {/* Step indicator */}
        <div className="flex items-center gap-0 px-6 pt-5 pb-3">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center">
              <div className="flex items-center gap-1.5">
                <div
                  className={cn(
                    "h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all",
                    i < stepIndex
                      ? "bg-primary text-primary-foreground"
                      : i === stepIndex
                        ? "bg-primary text-primary-foreground ring-2 ring-primary/30 ring-offset-2 ring-offset-background"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {i < stepIndex ? <Check className="h-3 w-3" /> : i + 1}
                </div>
                <span className={cn(
                  "text-[11px] font-medium hidden sm:inline",
                  i === stepIndex ? "text-foreground" : "text-muted-foreground"
                )}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn(
                  "w-8 h-px mx-2",
                  i < stepIndex ? "bg-primary" : "bg-border"
                )} />
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-border" />

        {/* Step: Template */}
        {step === 'template' && (
          <div className="px-6 py-5 space-y-3">
            <div>
              <h3 className="text-[14px] font-semibold text-foreground">Qual tipo de parcela?</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">Escolha um modelo ou crie do zero</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => selectTemplate(t.id)}
                  className={cn(
                    "flex flex-col items-start gap-2 p-3.5 rounded-xl border-2 text-left transition-all hover:border-primary/50 hover:bg-primary/5",
                    selectedTemplate === t.id ? "border-primary bg-primary/5" : "border-border"
                  )}
                >
                  <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                    {t.icon}
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-foreground">{t.label}</p>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">{t.description}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Context: existing coverage */}
            {budget > 0 && (
              <div className="mt-3 p-3 rounded-lg bg-muted/40 border border-border">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Cobertura contratual</span>
                  <span className={cn(
                    "font-mono font-semibold",
                    totalExisting >= budget ? "text-emerald-600" : "text-foreground"
                  )}>
                    {formatCurrency(totalExisting)} / {formatCurrency(budget)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      totalExisting >= budget ? "bg-emerald-500" : "bg-primary"
                    )}
                    style={{ width: `${Math.min((totalExisting / budget) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {existingInstallments.length} parcela{existingInstallments.length !== 1 ? 's' : ''} cadastrada{existingInstallments.length !== 1 ? 's' : ''}
                  {remaining > 0 && ` · ${formatCurrency(remaining)} restante`}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step: Details */}
        {step === 'details' && (
          <div className="px-6 py-5 space-y-4">
            <div>
              <h3 className="text-[14px] font-semibold text-foreground">Dados da parcela</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">Defina o valor, vencimento e descrição</p>
            </div>

            <div>
              <Label className="text-[12px]">Descrição *</Label>
              <Input
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Ex: 1ª parcela — Início de obra"
                className="h-9 text-[13px] mt-1"
              />
            </div>

            <div>
              <Label className="text-[12px]">Valor (R$) *</Label>
              <div className="relative mt-1">
                <Input
                  type="number"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  placeholder="0,00"
                  className="h-9 text-[13px] pr-20"
                />
                {budget > 0 && currentAmount > 0 && (
                  <span className={cn(
                    "absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono font-semibold",
                    overBudget ? "text-destructive" : "text-muted-foreground"
                  )}>
                    <Percent className="h-3 w-3 inline mr-0.5" />
                    {pctOfBudget.toFixed(1)}%
                  </span>
                )}
              </div>

              {/* Quick fill buttons */}
              {budget > 0 && remaining > 0 && (
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="text-[10px] text-muted-foreground">Preencher:</span>
                  {[10, 20, 30, 50].map(pct => {
                    const val = Math.round((budget * pct) / 100);
                    if (val > remaining + 1) return null;
                    return (
                      <button
                        key={pct}
                        onClick={() => setForm({ ...form, amount: String(val) })}
                        className="text-[10px] px-2 py-0.5 rounded-full border border-border bg-muted/50 hover:bg-primary/10 hover:border-primary/30 transition-colors text-muted-foreground hover:text-primary font-medium"
                      >
                        {pct}%
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setForm({ ...form, amount: String(Math.round(remaining)) })}
                    className="text-[10px] px-2 py-0.5 rounded-full border border-border bg-muted/50 hover:bg-primary/10 hover:border-primary/30 transition-colors text-muted-foreground hover:text-primary font-medium"
                  >
                    Restante
                  </button>
                </div>
              )}

              {/* Running total bar */}
              {budget > 0 && currentAmount > 0 && (
                <div className="mt-3 p-2.5 rounded-lg bg-muted/30 border border-border">
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="text-muted-foreground">Total com esta parcela</span>
                    <span className={cn("font-mono font-semibold", overBudget ? "text-destructive" : "text-foreground")}>
                      {formatCurrency(totalAfter)} / {formatCurrency(budget)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden flex">
                    <div
                      className="h-full bg-primary/60 transition-all"
                      style={{ width: `${Math.min((totalExisting / budget) * 100, 100)}%` }}
                    />
                    <div
                      className={cn(
                        "h-full transition-all",
                        overBudget ? "bg-destructive" : "bg-primary"
                      )}
                      style={{ width: `${Math.min(pctOfBudget, 100 - Math.min((totalExisting / budget) * 100, 100))}%` }}
                    />
                  </div>
                  {overBudget && (
                    <p className="text-[10px] text-destructive mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      Ultrapassa o orçamento em {formatCurrency(totalAfter - budget)}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <Label className="text-[12px]">Vencimento *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-9 text-[13px] mt-1",
                      !form.due_date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="h-3.5 w-3.5 mr-2" />
                    {form.due_date ? format(form.due_date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : 'Selecionar data'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={form.due_date}
                    onSelect={(d) => setForm({ ...form, due_date: d })}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className="p-3 pointer-events-auto"
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label className="text-[12px]">Observações</Label>
              <Textarea
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                placeholder="Condições especiais, referência de contrato..."
                className="text-[13px] min-h-[56px] mt-1"
              />
            </div>
          </div>
        )}

        {/* Step: Rules */}
        {step === 'rules' && (
          <div className="px-6 py-5 space-y-4">
            <div>
              <h3 className="text-[14px] font-semibold text-foreground">Regras operacionais</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">Defina se o atraso nesta parcela deve impactar a operação</p>
            </div>

            <div className="space-y-3">
              <label
                className={cn(
                  "flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all",
                  form.blocks_production ? "border-amber-400 bg-amber-50/50 dark:border-amber-600 dark:bg-amber-950/20" : "border-border hover:border-border/80"
                )}
              >
                <Checkbox
                  checked={form.blocks_production}
                  onCheckedChange={v => setForm({ ...form, blocks_production: !!v })}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Ban className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-[12px] font-semibold text-foreground">Bloqueia produção</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                    Se não paga, a produção da obra será considerada bloqueada. Aparece como alerta no painel do projeto.
                  </p>
                </div>
              </label>

              <label
                className={cn(
                  "flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all",
                  form.blocks_delivery ? "border-red-400 bg-red-50/50 dark:border-red-600 dark:bg-red-950/20" : "border-border hover:border-border/80"
                )}
              >
                <Checkbox
                  checked={form.blocks_delivery}
                  onCheckedChange={v => setForm({ ...form, blocks_delivery: !!v })}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Ban className="h-4 w-4 text-red-600 dark:text-red-400" />
                    <span className="text-[12px] font-semibold text-foreground">Bloqueia entrega</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                    Se não paga, a entrega final da obra será impedida. Comum na parcela final ou de aceite.
                  </p>
                </div>
              </label>
            </div>

            {!form.blocks_production && !form.blocks_delivery && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/40 border border-border">
                <Info className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  Sem regras de bloqueio, esta parcela não impacta a operação se ficar em atraso. Recomendamos configurar pelo menos uma regra para parcelas de alto valor.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step: Review */}
        {step === 'review' && (
          <div className="px-6 py-5 space-y-4">
            <div>
              <h3 className="text-[14px] font-semibold text-foreground">Revisar e confirmar</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">Confira os dados antes de salvar</p>
            </div>

            <div className="rounded-xl border border-border overflow-hidden">
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Descrição</span>
                  <span className="text-[12px] font-medium text-foreground">{form.description}</span>
                </div>
                <div className="border-t border-border/50" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Valor</span>
                  <div className="text-right">
                    <span className="text-[14px] font-bold text-foreground font-mono">{formatCurrency(currentAmount)}</span>
                    {budget > 0 && (
                      <span className="text-[10px] text-muted-foreground ml-1.5">({pctOfBudget.toFixed(1)}%)</span>
                    )}
                  </div>
                </div>
                <div className="border-t border-border/50" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Vencimento</span>
                  <span className="text-[12px] font-medium text-foreground">
                    {form.due_date ? format(form.due_date, "dd/MM/yyyy") : '—'}
                  </span>
                </div>
                <div className="border-t border-border/50" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Nº da parcela</span>
                  <span className="text-[12px] font-medium text-foreground font-mono">#{existingInstallments.length + 1}</span>
                </div>
                {form.notes && (
                  <>
                    <div className="border-t border-border/50" />
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-[11px] text-muted-foreground shrink-0">Observações</span>
                      <span className="text-[11px] text-foreground text-right">{form.notes}</span>
                    </div>
                  </>
                )}
              </div>

              {(form.blocks_production || form.blocks_delivery) && (
                <div className="px-4 py-2.5 bg-muted/30 border-t border-border flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] text-muted-foreground">Regras:</span>
                  {form.blocks_production && (
                    <Badge variant="outline" className="text-[10px] gap-1 bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/50">
                      <Ban className="h-3 w-3" /> Bloqueia produção
                    </Badge>
                  )}
                  {form.blocks_delivery && (
                    <Badge variant="outline" className="text-[10px] gap-1 bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800/50">
                      <Ban className="h-3 w-3" /> Bloqueia entrega
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {overBudget && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                <p className="text-[11px] text-destructive font-medium">
                  O total de parcelas ({formatCurrency(totalAfter)}) ultrapassa o orçamento do projeto ({formatCurrency(budget)}).
                </p>
              </div>
            )}
          </div>
        )}

        {/* Footer navigation */}
        <div className="border-t border-border px-6 py-3 flex items-center justify-between bg-muted/20">
          <div>
            {step !== 'template' && (
              <Button
                variant="ghost"
                size="sm"
                className="text-[12px] gap-1"
                onClick={() => {
                  const prev = STEPS[stepIndex - 1];
                  if (prev) setStep(prev.key);
                }}
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Voltar
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="text-[12px]" onClick={resetAndClose}>
              Cancelar
            </Button>
            {step === 'review' ? (
              <Button size="sm" className="text-[12px] gap-1" onClick={handleSubmit} disabled={isAdding}>
                <CreditCard className="h-3.5 w-3.5" />
                {isAdding ? 'Salvando...' : 'Criar parcela'}
              </Button>
            ) : step !== 'template' ? (
              <Button
                size="sm"
                className="text-[12px] gap-1"
                onClick={() => {
                  const next = STEPS[stepIndex + 1];
                  if (next) setStep(next.key);
                }}
                disabled={step === 'details' && !canAdvanceDetails}
              >
                Próximo <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
