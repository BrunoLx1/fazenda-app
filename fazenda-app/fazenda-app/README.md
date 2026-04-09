# FazendaApp 🌾

App de controle de presença e pagamento de funcionários de fazenda.

**Stack:** Expo + SQLite local (funciona offline) + EAS Build (gera APK)

---

## Pré-requisitos

- Node.js instalado (https://nodejs.org — versão 18 ou 20)
- Conta gratuita na Expo: https://expo.dev (crie uma agora)
- Celular Android com "Fontes desconhecidas" habilitado (para instalar o APK)

---

## Passo 1 — Instalar dependências

Abra o terminal na pasta do projeto e execute:

```bash
npm install
```

---

## Passo 2 — Instalar o EAS CLI

```bash
npm install -g eas-cli
```

---

## Passo 3 — Fazer login na Expo

```bash
eas login
```

Entre com email e senha da sua conta em expo.dev.

---

## Passo 4 — Criar o projeto na Expo

```bash
eas init
```

Isso vai gerar um `projectId` e atualizar o `app.json` automaticamente.

---

## Passo 5 — Gerar o APK

```bash
eas build --platform android --profile preview
```

- O build roda na nuvem (não precisa de Android Studio)
- Demora entre 5 e 15 minutos na primeira vez
- Ao terminar, ele mostra um link para baixar o `.apk`

---

## Passo 6 — Instalar no Android

1. Baixe o `.apk` pelo link que aparece no terminal (ou em expo.dev → Builds)
2. Transfira para o celular Android (WhatsApp, e-mail, cabo USB, Google Drive...)
3. No celular: abra o arquivo `.apk` e instale
4. Se aparecer aviso de "app de fonte desconhecida", aceite

---

## Testar antes de gerar o APK (opcional)

Se quiser testar no celular direto sem gerar APK:

```bash
npx expo start
```

Instale o app **Expo Go** no celular Android e escaneie o QR code.

> ⚠️ O Expo Go **não suporta expo-sqlite** diretamente desde o SDK 50.
> Para testar com banco de dados funcionando, use o build de preview acima.

---

## Estrutura do projeto

```
fazenda-app/
├── App.js                        ← navegação principal
├── app.json                      ← config do app
├── eas.json                      ← config do build
├── src/
│   ├── database/
│   │   └── db.js                 ← SQLite: tabelas e CRUD completo
│   ├── screens/
│   │   ├── HomeScreen.js         ← tela inicial
│   │   ├── FuncionariosScreen.js ← lista de funcionários
│   │   ├── CadastroScreen.js     ← cadastrar / editar funcionário
│   │   ├── LancamentoScreen.js   ← presença diária (P/F/M/E)
│   │   ├── DetalheScreen.js      ← detalhe do lançamento
│   │   ├── FechamentoScreen.js   ← cálculo de pagamento por período
│   │   └── RelatoriosScreen.js   ← relatórios mensais
│   └── components/
│       └── theme.js              ← cores e estilos globais
```

---

## Banco de dados

Arquivo SQLite armazenado localmente no celular.
Tabelas criadas automaticamente na primeira abertura:

- **funcionarios** — cadastro completo com Pix
- **lancamentos** — presença diária com valor calculado
- **fechamentos** — histórico de fechamentos (futuro)

---

## Regras de negócio implementadas

| Situação | Cálculo |
|----------|---------|
| P (Presente) | 100% da diária |
| F (Falta) | R$ 0,00 |
| M (Meia) | 50% da diária |
| E (Extra) | 100% + valor extra digitado |

- Funcionário inativo não aparece no lançamento diário
- Valor da diária já vem automático do cadastro
- Fechamento soma automaticamente por período
- Chave Pix vinculada ao funcionário
- Compartilhar resumo via WhatsApp/e-mail com um toque

---

## Troubleshooting

**"command not found: eas"**
→ Execute: `npm install -g eas-cli` e tente de novo

**Build falhou**
→ Acesse expo.dev → seu projeto → Builds → veja o log de erro

**APK não instala no celular**
→ Vá em Configurações → Segurança → Fontes desconhecidas → Habilitar

---

## Próximos passos sugeridos

- [ ] Adicionar DatePicker nativo para selecionar datas
- [ ] Exportar relatório em PDF
- [ ] Backup dos dados por e-mail
- [ ] Notificação para lembrar de lançar presença
- [ ] Login com senha para proteger os dados
