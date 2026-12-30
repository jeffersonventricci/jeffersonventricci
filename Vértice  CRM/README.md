# Vértice 0.5.14

Protótipo local em HTML, CSS e JavaScript. Abra `index.html` no navegador.

## Primeiro acesso demonstrativo
- E-mail: `admin@vertice.local`
- Senha: `Vertice@2026`

O administrador pode cadastrar usuários em **Configurações → Usuários e permissões**.

## Importante sobre segurança
Esta versão utiliza LocalStorage e autenticação demonstrativa no próprio navegador. Senhas e permissões não têm proteção adequada para produção; usuários técnicos podem inspecionar ou alterar os dados locais. Não utilize credenciais reais nem dados pessoais sensíveis. O login não oferece autenticação segura entre computadores, sincronização ou recuperação de senha por e-mail. Para uso empresarial real será necessário backend, banco de dados e autenticação no servidor.

Os dados permanecem no navegador/dispositivo utilizado. Faça backups JSON regularmente.


## Atualizações 0.5.4
- Dados operacionais separados por usuário no LocalStorage. Os dados legados da versão 0.5.3 são preservados no espaço do administrador original.
- Perfil e foto armazenados individualmente por usuário.
- Backup e restauração passam a operar sobre o espaço de dados do usuário autenticado.
- Identidade da tela de login centralizada e controle de senha atualizado com ícones de olho/olho riscado e atributos de acessibilidade.


## Correção de revisão 0.5.4
- Corrigido o controle de exibição de senha: agora usa SVG inline, sem depender de Font Awesome ou de fonte externa de ícones.
- Corrigida a identificação visual após login: o perfil inicial passa a usar nome, cargo, setor e e-mail do usuário autenticado, em vez de valores fixos do administrador.
- Novas contas começam com áreas operacionais vazias, sem herdar os registros demonstrativos do administrador.
- O espaço legado da versão 0.5.3 continua associado somente à conta original de administrador.

## Atualizações 0.5.6
- Novo lead cria automaticamente uma oportunidade na primeira coluna do Kanban (Novas oportunidades), mantendo vínculo pelo identificador do lead.
- Nova oportunidade cria automaticamente um lead correspondente, com vínculo pelo identificador da oportunidade.
- A criação cruzada evita duplicidade quando o usuário utiliza a ação de conversão do lead.
- Cadastro de cliente permite selecionar somente usuários cadastrados e ativos quando o usuário tem permissão de gestão de usuários.
- Usuários sem permissão de gestão de usuários ficam automaticamente definidos como responsáveis pelos clientes que criarem; ao editar, a responsabilidade existente é preservada.


## Atualizações 0.5.9 — Preparação das preferências de backup em nuvem
- Google Drive e Dropbox aparecem como serviços independentes: o usuário pode selecionar somente um, os dois ou nenhum.
- A seleção é salva nas preferências do usuário autenticado, sem exigir conexão simultânea entre provedores.
- A interface informa claramente que a autorização OAuth e o envio real para a nuvem ainda dependem do cadastro dos aplicativos e de backend seguro.
- Nenhuma senha de Google ou Dropbox é solicitada ou armazenada pelo Vértice.
- O backup local JSON permanece disponível em Dados e armazenamento.

**Limitação técnica:** esta é uma aplicação estática executada pelo `index.html`, com autenticação e dados no navegador. Não é seguro armazenar tokens OAuth de longa duração no LocalStorage. Para ativar a conexão real, será necessário configurar os projetos OAuth do Google e Dropbox e implementar endpoints de backend para concluir a autorização, proteger tokens e transferir os arquivos.


## Atualizações 0.5.9 — Central de ajuda e conta de backup
- Criada a Central “Precisa de Ajuda?” acessível pelo menu lateral.
- Incluído guia de utilização por módulos, processo comercial recomendado, boas práticas e FAQ com respostas iniciais.
- O fluxo de seleção de Google Drive e Dropbox agora permite informar o e-mail da conta pretendida, reutilizar ou alterar o e-mail anteriormente salvo e desativar cada provedor individualmente.
- A seleção de e-mail é apenas uma preferência local: autenticação OAuth e transferência real de arquivos ainda dependem da integração de backend.


## Atualizações 0.5.10 — Guia contextual e backup rápido
- Adicionado guia expansível em Dashboard, Leads, Oportunidades, Clientes, Atividades e Relatórios, com explicação do módulo, orientações de uso e FAQ específico.
- Adicionado botão de download do backup JSON diretamente em cada uma dessas telas.
- Mantida a opção de exportar/importar backup em Configurações → Dados e armazenamento.
- Backup continua local: os dados são exportados do LocalStorage do navegador para um arquivo JSON.


## Atualizações 0.5.11 — Revisão e estabilidade
- Corrigida a movimentação de oportunidades no Kanban para aceitar identificadores numéricos e textuais.
- Incluída uma alternativa acessível para mover oportunidades entre etapas pelo menu de cada cartão, inclusive em telas touch.
- Reforçada a geração do backup JSON, com tratamento de erro e acionamento de download compatível com navegadores.
- Corrigidos os links internos da Central de Ajuda para rolar até a seção selecionada sem acionar uma rota inexistente.
- Padronizada a identificação da versão para 0.5.11.
- Alinhado o limite de upload da foto de perfil ao texto da interface: 2 MB.
- Corrigido o texto de confirmação de saída para informar o retorno à tela de login.

**Escopo:** esta revisão corrige comportamentos existentes. Não adiciona módulos ou altera a identidade visual do Vértice. A conexão real com Google Drive/Dropbox e a busca global permanecem fora do escopo desta versão.


## Versão 0.5.14
- Correção da sincronização do perfil com os dados da conta autenticada.
- Menu de perfil com abertura, posicionamento e fechamento mais robustos.
- Busca global funcional nos módulos Leads, Oportunidades, Clientes e Atividades.
- Exportação de backup JSON reforçada em Configurações → Dados e armazenamento.


## 0.5.14
- Menu de conta com acesso explícito a Meu perfil, Configurações, Trocar usuário e Sair.
- Ação de backup visível no cabeçalho de Configurações e também em Dados e armazenamento.
- Ajustes de acessibilidade e robustez dos controles de conta e exportação.


## Versão 0.5.14 — correção do menu de perfil
- Clique nos avatares superior direito e inferior esquerdo tratado por um único controlador de eventos delegado.
- Menu reposicionado dinamicamente para permanecer visível dentro da janela.
- Ações Meu perfil, Configurações, Trocar usuário e Sair preservadas e vinculadas às rotas/tela de acesso.
- Fechamento por clique fora, tecla Esc, redimensionamento e rolagem.


## Atualização visual 0.5.15

- Interface redesenhada com a identidade visual clara do Vértice: fundo creme, superfícies brancas e acentos azuis.
- Dashboard reorganizado com indicadores, desempenho comercial, distribuição do funil, próximas atividades, clientes e movimentações recentes.
- Leads reorganizado com indicadores, funil por status, painel de detalhes e tabela pesquisável.
- Alternância global entre tema claro e escuro disponível no cabeçalho em todas as abas.
- Mantida a camada de dados existente em LocalStorage, incluindo os registros de leads, oportunidades, clientes e atividades.
- Mantidas as rotinas existentes de cadastro, edição, conversão, vínculo entre leads e oportunidades, filtros, exportação e backup.

### Executar

1. Instale Node.js LTS.
2. Na pasta do projeto, execute `npm install`.
3. Execute `npm start` para abrir o aplicativo Electron.
4. Para gerar o instalador Windows, execute `npm run dist`.

A pasta `dist` e `node_modules` não acompanham este pacote-fonte: são artefatos gerados localmente. O instalador deve ser reconstruído após a instalação das dependências.


## Versão 0.5.18
Consulte `CHANGELOG_0.5.18.md` para as melhorias no cadastro de usuários, cargos, setores e níveis de acesso.


## Versão 0.5.19 — visão consolidada por perfil

A versão diferencia o escopo de dados por nível de acesso:
- **Operação:** enxerga os registros do próprio usuário.
- **Gestão:** acompanha e administra os registros de toda a equipe, incluindo autoria.
- **Relatórios de equipe:** consulta o Dashboard e os Relatórios com dados consolidados, sem acesso aos módulos operacionais.
- **Administrador:** acesso total.
- **Somente consulta:** visualização dos próprios registros.

Para compartilhar cadastros entre computadores, o projeto precisa estar conectado ao Supabase, com as tabelas e políticas de `supabase/schema.sql` aplicadas. Sem nuvem, o LocalStorage continua isolado por navegador e dispositivo.
