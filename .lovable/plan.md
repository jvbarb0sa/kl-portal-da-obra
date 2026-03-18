

## Plano: Melhorar UI/UX do footer do sidebar interno

O footer do sidebar interno (Configurações + Sair) está visualmente pobre comparado ao do `ClientLayout`, que tem um bloco de perfil do usuário com avatar, nome e empresa. A imagem mostra ícones pequenos e texto sem destaque.

### Alterações em `src/layouts/InternalLayout.tsx`

Redesenhar o bloco inferior do sidebar (linhas 55-74) para incluir:

1. **Bloco de perfil do usuário** — igual ao `ClientLayout`: avatar com iniciais em fundo accent, nome do usuário ("Karla Lima"), cargo/empresa ("Admin · KL Engenharia"), com tipografia adequada
2. **Separador visual** entre perfil e ações
3. **Configurações e Sair** — com espaçamento, padding e hover states melhorados, ícones alinhados, texto com opacidade reduzida no estado normal
4. **Respeitar estado collapsed** — quando collapsed, mostrar apenas o avatar (sem nome/cargo) e ícones sem texto

Resultado: footer do sidebar interno fica consistente com o do cliente, com identidade visual coerente e boa usabilidade.

