# Vértice CRM 0.5.19

## Escopo de dados por perfil
- Operação: consulta e movimenta apenas os próprios registros.
- Gestão: visualiza e administra registros de todos os usuários, com identificação de autoria; mantém acesso operacional, equipe e relatórios.
- Relatórios de equipe: consulta a visão consolidada no Dashboard e em Relatórios, sem acesso aos módulos operacionais.
- Administrador: acesso total.
- Somente consulta: mantém a visualização restrita ao próprio espaço de trabalho.

## Sincronização
- Amplia a descoberta de espaços locais para incluir contas já existentes no navegador.
- Mantém a sincronização das coleções de Leads, Oportunidades, Clientes e Atividades pelo Supabase.
- O compartilhamento entre computadores depende da conexão Supabase configurada e das tabelas/políticas do schema aplicadas.

## Interface
- Corrige o ícone do alternador de tema: lua no modo claro e sol no modo escuro.
- Substitui caracteres genéricos do Dashboard por ícones SVG.
- Aumenta contraste e legibilidade da distribuição de oportunidades e próximas atividades, especialmente no modo escuro.
