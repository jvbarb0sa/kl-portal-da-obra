

## Atualizar dados da empresa em todo o projeto

Atualizar o nome e CNPJ da empresa de "KL Engenharia" / "12.345.678/0001-90" para os dados reais:

- **Nome**: KL Engenharia Elétrica LTDA
- **CNPJ**: 56.104.172/0001-60

### Arquivos a alterar

| Arquivo | O que muda |
|---|---|
| `src/pages/internal/InternalSettings.tsx` | Estado inicial `companyName` |
| `src/layouts/InternalLayout.tsx` | Texto na sidebar |
| `src/components/InternalOnboarding.tsx` | `companyData.name` e `companyData.cnpj` |
| `src/pages/internal/InternalProfile.tsx` | `profileData.company`, `companyData.name` e `companyData.cnpj` |

Substituição direta de strings, sem mudança de lógica.

