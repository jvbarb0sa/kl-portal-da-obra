

## Unificar Avatares no Gráfico de Orçamento

### Problema
O `ClientRevenueChart` usa um avatar cinza genérico (`bg-black-haze-200` com iniciais cinzas) em vez do `ClientAvatar` colorido que já existe no sistema. O resultado é o visual apagado da image-181.png, quando deveria ser o colorido da image-182.png.

### Solução
Substituir o avatar inline cinza no `ClientRevenueChart` pelo componente `ClientAvatar` que já possui cores consistentes via hash do nome da empresa. O `ClientAvatar` usa `rounded-[6px]` (quadrado arredondado) com fundo colorido e texto branco — exatamente o padrão desejado.

### Alteração em `src/components/clients/ClientRevenueChart.tsx`

1. Importar `ClientAvatar` de `@/components/clients/ClientAvatar`
2. Remover a função `getInitials` (não mais necessária)
3. Substituir o bloco do avatar (linhas 125-129):
   - **De**: `<div className="w-7 h-7 rounded-full bg-black-haze-200 ...">` com iniciais cinzas
   - **Para**: `<ClientAvatar company={item.company} className="w-7 h-7" />`

Isso garante que cada empresa terá a mesma cor consistente em todas as listagens (tabela de clientes, gráfico de orçamento, spotlight drawer, etc.), usando o hash do nome da empresa para atribuição de cor.

### Sobre logos de empresa
O sistema atualmente não possui um campo `logo` na interface `Client` nem na tabela do banco. Quando essa funcionalidade for adicionada (upload de logo via Settings), o `ClientAvatar` poderá ser estendido para exibir a imagem quando disponível, com fallback para as iniciais coloridas.

