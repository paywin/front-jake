# Treasure Hunt — Frontend

Aplicativo acadêmico em **React Native com Expo**, adaptado do [Treasure Hunt original](https://github.com/paywin/treasurehunt). A proposta é gerenciar uma coleção de tesouros com telas simples em português.

Permite **cadastrar, listar, editar e excluir** tesouros. Cada registro tem nome, raridade, quantidade e descrição. A exclusão pede confirmação e o aplicativo mostra carregamento, lista vazia e erros de conexão.

Os dados são enviados para a [API back-jake](https://github.com/paywin/back-jake) e salvos no MongoDB. Não há armazenamento local da coleção nem dependência da API do Fortnite ou de sensores. O sorteio de baús do original foi substituído pelo cadastro manual. É uma coleção compartilhada, sem login.

## Requisitos

- Node.js 22.13 ou superior (recomendado: Node.js 24 LTS) e npm.
- Backend e MongoDB em execução: siga primeiro o README do [back-jake](https://github.com/paywin/back-jake).
- Para celular: Expo Go compatível com o SDK 58 usado no projeto; alternativamente, emulador Android/iOS ou navegador para demonstração.

## Como rodar

```bash
git clone https://github.com/paywin/front-jake.git
cd front-jake
npm ci
```

Copie `.env.example` para `.env` (PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`). Configure o endereço do backend, mantendo `/api` no final:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api
```

Substitua `192.168.1.10` pelo IPv4 do computador que executa a API (no Windows, veja com `ipconfig`).

| Ambiente | Endereço da API |
| --- | --- |
| Celular físico | `http://IP-DO-COMPUTADOR:3000/api` |
| Emulador Android padrão | `http://10.0.2.2:3000/api` |
| Simulador iOS no Mac da API | `http://localhost:3000/api` |
| Navegador no computador da API | `http://localhost:3000/api` |

Celular e computador devem estar na mesma rede Wi-Fi. Libere a porta 3000 no firewall para sua rede privada, se necessário. `localhost` no celular aponta para o próprio celular. Teste `http://IP-DO-COMPUTADOR:3000/health` no navegador do celular; deve retornar `{"status":"ok"}`. O túnel do Expo não expõe automaticamente a API.

```bash
npm start
```

Leia o QR code com Expo Go, pressione `a` para Android ou `i` para o simulador iOS (macOS). Para demonstrar no navegador:

```bash
npm run web
```

Após mudar `.env`, recarregue o app; se necessário, execute `npx expo start --clear`. Variáveis `EXPO_PUBLIC_` são públicas: não coloque senhas nelas ([documentação Expo](https://docs.expo.dev/guides/environment-variables/)).

## Roteiro para demonstrar o CRUD

1. Toque em **Novo tesouro**, preencha nome, raridade, quantidade e descrição, e salve.
2. Confira o item na lista. Feche/reabra o app e atualize: o item continua salvo no backend.
3. Toque em **Editar**, altere os campos e salve.
4. Toque em **Excluir**. Primeiro teste cancelar; depois confirme a exclusão.
5. Atualize a lista e confirme que o item foi removido.

## Organização e verificação

- `App.js`: lista, formulário e confirmação de exclusão.
- `src/api.js`: chamadas HTTP com `fetch` e tempo limite.
- `src/styles.js`: estilos básicos.
- `app.json`: configuração do Expo.

```bash
npx expo install --check
npx expo export --platform all
```

O segundo comando verifica a geração dos bundles; não substitui executar o aplicativo no dispositivo. Os testes de integração do CRUD ficam no backend.

Na verificação desta entrega, o `npm audit` apontou três avisos moderados na cadeia Expo → `@expo/fingerprint` → `minimatch` (ferramentas de build). A correção automática sugeria trocar a versão principal do Expo, por isso não foi aplicada. Acompanhe as atualizações do SDK antes de usar o projeto em produção.
