# Integração do Vértice com Supabase (Plano Gratuito)

O projeto já está preparado para sincronizar **usuários, perfis, leads, oportunidades, clientes, atividades e configurações** com o banco PostgreSQL do Supabase sem custo.

## Passo 1: Criar o projeto gratuito no Supabase
1. Acesse [supabase.com](https://supabase.com) e crie uma conta gratuita.
2. Clique em **New Project**, escolha um nome (ex.: `vertice-crm`), defina uma senha forte para o banco e selecione a região mais próxima (ex.: `South America (São Paulo)`).
3. Aguarde cerca de 1 a 2 minutos até o projeto ficar pronto.

## Passo 2: Criar as tabelas no banco de dados
1. No menu lateral do Supabase, abra **SQL Editor**.
2. Clique em **New query**.
3. Copie todo o conteúdo do arquivo `supabase/schema.sql` deste projeto, cole no editor e clique em **Run**.
4. Confirme que apareceu a mensagem de sucesso (`Success. No rows returned` ou similar).

## Passo 3: Conectar o Vértice ao Supabase
1. No painel do Supabase, vá em **Project Settings** (ícone de engrenagem) → **API** (ou **Data API**).
2. Copie dois valores públicos:
   - **Project URL** (ex.: `https://abcdefghijk.supabase.co`)
   - **anon / public** key (ou **Publishable key**)
   > Nunca utilize a `service_role` key no frontend.
3. Você pode configurar de **duas formas**:
   - **No código (`js/config.js`)** — recomendado se for hospedar em servidor/Vercel/Netlify/GitHub Pages:
     ```js
     window.VERTICE_CONFIG = {
       googleClientId: '...',
       supabaseUrl: 'https://SUA-URL.supabase.co',
       supabaseAnonKey: 'SUA-ANON-KEY'
     };
     ```
   - **Diretamente pela tela do sistema**:
     Abra o Vértice → **Configurações → Dados e armazenamento → Integração Supabase**, cole a URL e a Anon Key e clique em **Testar e salvar conexão**.

## Observações do plano gratuito
- **Limites gratuitos:** 500 MB de banco PostgreSQL, 50.000 usuários ativos/mês e requisições de API ilimitadas para uso normal de CRM.
- **Pausa automática por inatividade:** No plano gratuito, projetos sem nenhuma requisição por **7 dias seguidos** entram em pausa e podem ser reativados com 1 clique no painel do Supabase.
- **Cache offline:** O Vértice continua mantendo um cache no `LocalStorage` para carregamento instantâneo e fallback caso fique sem internet.
