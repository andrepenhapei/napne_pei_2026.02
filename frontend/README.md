# React + Vite

## Configurar login Google

O login exige um OAuth Client ID real do tipo **Web application** no Google Cloud.
Use o campo **Client ID** (não o Project ID, número do projeto, e-mail ou API key);
o valor deve terminar em `apps.googleusercontent.com`.
Adicione `http://localhost:5173` como origem JavaScript autorizada e configure o
mesmo Client ID nos dois arquivos:

- Copie `.env.example` para `.env.local` e defina `VITE_GOOGLE_CLIENT_ID`.
- No `backend/.env`, defina `GOOGLE_CLIENT_ID` com o mesmo valor.

Reinicie o Vite e o Django após alterar as variáveis. Sem um Client ID válido, o
botão Google fica desativado e o login de demonstração continua disponível.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
