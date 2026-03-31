

## Remover WhatsApp + Melhorar Notificações do Cliente

### O que muda

**1. Remover WhatsApp das notificações (ambos portais)**
- Remover a opção `whatsapp` do array de canais em `ClientProfile.tsx` e `InternalProfile.tsx`
- Remover `whatsapp` do state `notifications`

**2. Melhorar a seção de Notificações do cliente**
Tornar a seção mais informativa e menos genérica:

- Adicionar ícones específicos para cada canal (Bell para Push, Smartphone para SMS, Mail para E-mail)
- Adicionar um badge "Em breve" nos canais SMS (já que provavelmente não está implementado ainda)
- Melhorar as descrições com mais contexto sobre o que cada canal notifica
- Adicionar uma nota contextual no topo: quais tipos de evento geram notificações (atualizações de projeto, documentos, aprovações, etc.)

### Arquivos

| Arquivo | Ação |
|---|---|
| `src/pages/client/ClientProfile.tsx` | Remover WhatsApp, melhorar UI de notificações |
| `src/pages/internal/InternalProfile.tsx` | Remover WhatsApp, manter consistência |

### Estrutura final da seção Notificações

```text
SectionCard
├── Título: "Notificações"
├── Subtítulo: "Escolha como deseja ser notificado sobre atualizações, documentos e aprovações."
├── Canal: Push
│   ├── Icon: Bell
│   ├── Label: "Notificações Push"
│   ├── Desc: "Receba alertas em tempo real no navegador e dispositivo."
│   └── Switch (ativo)
├── Divider
├── Canal: SMS
│   ├── Icon: Smartphone
│   ├── Label: "SMS" + badge "Em breve"
│   ├── Desc: "Alertas por mensagem de texto para eventos críticos."
│   └── Switch (desabilitado)
├── Divider
└── Canal: E-mail
    ├── Icon: Mail
    ├── Label: "E-mail"
    ├── Desc: "Resumos e notificações importantes por email."
    └── Switch (ativo)
```

