# Gerando o executável (.exe) do Vértice com Electron

## Pré-requisito
Instale o **Node.js LTS** no Windows: [nodejs.org](https://nodejs.org)

## Passo a passo no Windows
1. Extraia a pasta do projeto.
2. Abra a pasta no **VS Code** (ou abra o **PowerShell** dentro dela).
3. Instale as dependências do Electron:
   ```bash
   npm install
   ```
4. *(Opcional)* Teste o aplicativo desktop antes de gerar o `.exe`:
   ```bash
   npm start
   ```
5. Gere o `.exe` (instalador + versão portátil):
   ```bash
   npm run dist
   ```
6. Ao finalizar, os arquivos estarão na pasta **`dist/`**:
   - `Vértice CRM Setup 0.5.14.exe` (instalador com atalho na Área de Trabalho e Menu Iniciar)
   - `Vértice CRM 0.5.14.exe` (versão portátil que abre direto sem instalar)

## Dica: ícone personalizado
Se quiser usar sua própria logo como ícone do `.exe`, salve um arquivo `icon.ico` (256x256) dentro de uma pasta `build/` na raiz do projeto — o `electron-builder` reconhece `build/icon.ico` automaticamente.
