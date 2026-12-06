# 🥗 Clínica de Nutrição

Sistema web enxuto para gestão de **pacientes, consultas e dietas** de uma clínica de nutrição. Projeto acadêmico desenvolvido com **Node.js, Express e MongoDB**, com interface em HTML, CSS e JavaScript puro.

## 📋 Sumário
- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#-tecnologias)
- [Arquitetura e estrutura de pastas](#-arquitetura-e-estrutura-de-pastas)
- [Como executar](#-como-executar)
- [Configuração da string de conexão](#-configuração-da-string-de-conexão)
- [Rotas da API](#-rotas-da-api)
- [Regras de negócio](#-regras-de-negócio)
- [Modelo de dados](#-modelo-de-dados)
- [Documentação de modelagem](#-documentação-de-modelagem)
- [Testes manuais](#-testes-manuais)
- [Limitações e melhorias futuras](#-limitações-e-melhorias-futuras)

## ✅ Funcionalidades

O sistema possui três perfis de uso (sem login, apenas para demonstração), cada um com suas funcionalidades:

| Perfil | Funcionalidade |
|---|---|
| **Administrador** | Cadastrar paciente |
| | Reagendar consulta |
| | Cancelar consulta |
| **Paciente** | Marcar consulta |
| | Visualizar suas consultas |
| | Verificar sua dieta |
| **Nutricionista** | Confirmar consulta |
| | Adiar consulta |
| | Prescrever dieta |

As duas funcionalidades principais exigidas no trabalho são:
1. **Cadastro de paciente** — grava no banco de dados.
2. **Marcar consulta** — lê os pacientes e nutricionistas do banco, valida se o horário está livre e grava a consulta.

## 🛠 Tecnologias

- [Node.js](https://nodejs.org/) 18 ou superior
- [Express](https://expressjs.com/) — servidor e API REST
- [MongoDB](https://www.mongodb.com/) + [Mongoose](https://mongoosejs.com/) — banco de dados e modelagem
- [dotenv](https://github.com/motdotla/dotenv) — variáveis de ambiente
- HTML, CSS e JavaScript (front-end sem frameworks)

## 🧱 Arquitetura e estrutura de pastas

O back-end é dividido em camadas, cada uma com uma responsabilidade:

```
Rotas  →  Controllers  →  Services  →  Models  →  MongoDB
```

| Camada | Responsabilidade |
|---|---|
| **routes** | Define os endereços (URLs) da API |
| **controllers** | Recebe a requisição HTTP e devolve a resposta |
| **services** | Regras de negócio e validações |
| **models** | Estrutura das coleções (schemas Mongoose) |
| **middlewares** | Tratamento centralizado de erros |
| **config** | Conexão com o banco, variáveis de ambiente e dados iniciais |
| **utils** | Funções reutilizáveis (datas, validações, erros) |

```
clinica-nutricao/
├── docs/                      # Diagramas (.drawio)
├── public/                    # Front-end
│   ├── css/style.css
│   ├── js/
│   │   ├── api.js             # Chamadas à API
│   │   └── app.js             # Lógica das telas
│   └── index.html
├── src/
│   ├── config/                # index.js (env), db.js (conexão), seed.js (dados iniciais)
│   ├── controllers/
│   ├── middlewares/           # erros.js
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js                 # Configuração do Express
│   └── server.js              # Ponto de entrada
├── .env.example               # Modelo do arquivo de variáveis
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Como executar

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18+
- Um banco MongoDB: **local** ([MongoDB Community](https://www.mongodb.com/try/download/community)) ou na nuvem ([MongoDB Atlas](https://www.mongodb.com/atlas), plano gratuito)

### Passo a passo

```bash
# 1. Clonar o repositório
git clone https://github.com/SEU-USUARIO/clinica-nutricao.git
cd clinica-nutricao

# 2. Instalar as dependências
npm install

# 3. Criar o arquivo .env (veja a seção abaixo)
cp .env.example .env        # no Windows (cmd): copy .env.example .env

# 4. Iniciar o sistema
npm start
```

Acesse **http://localhost:3000**.

Na primeira execução o sistema cria automaticamente no banco `clinica` 1 administrador e 2 nutricionistas (Dra. Carla Mendes e Dr. Paulo Ribeiro).

Para desenvolvimento, com reinício automático ao salvar: `npm run dev`.

## 🔐 Configuração da string de conexão

A string de conexão do MongoDB contém usuário e senha, por isso **não fica no código nem é enviada ao GitHub**. Ela é lida do arquivo `.env`, que está listado no `.gitignore`.

1. Copie `.env.example` para `.env`.
2. Edite o `.env` e coloque a sua string de conexão:

```env
# MongoDB Atlas
MONGO_URI=mongodb+srv://USUARIO:SENHA@seu-cluster.mongodb.net/clinica?retryWrites=true&w=majority

# ou MongoDB local
# MONGO_URI=mongodb://127.0.0.1:27017/clinica

PORT=3000
```

Se o `.env` não existir, o sistema tenta conectar em `mongodb://127.0.0.1:27017/clinica` (MongoDB local).

> ⚠️ **Nunca** envie o arquivo `.env` ao GitHub nem escreva a string de conexão diretamente no código do repositório. Se isso acontecer por engano, troque a senha do usuário no MongoDB Atlas imediatamente.

## 🌐 Rotas da API

Todas retornam JSON. Em caso de erro, a resposta tem o formato `{ "erro": "mensagem" }`.

| Método | Rota | Descrição | Perfil |
|---|---|---|---|
| `POST` | `/api/pacientes` | Cadastra paciente (`nome`, `telefone`) | Administrador |
| `GET` | `/api/pacientes` | Lista pacientes | Todos |
| `GET` | `/api/nutricionistas` | Lista nutricionistas | Todos |
| `POST` | `/api/consultas` | Marca consulta (`pacienteId`, `nutricionistaId`, `data`, `horario`) | Paciente |
| `GET` | `/api/consultas` | Lista consultas (filtros `?pacienteId=` e `?nutricionistaId=`) | Todos |
| `PATCH` | `/api/consultas/:id/confirmar` | Confirma a consulta | Nutricionista |
| `PATCH` | `/api/consultas/:id/adiar` | Adia para nova `data` e `horario` | Nutricionista |
| `PATCH` | `/api/consultas/:id/reagendar` | Reagenda para nova `data` e `horario` | Administrador |
| `PATCH` | `/api/consultas/:id/cancelar` | Cancela a consulta | Administrador |
| `POST` | `/api/dietas` | Prescreve dieta (`pacienteId`, `nutricionistaId`, `descricao`, `dataInicio`) | Nutricionista |
| `GET` | `/api/dietas?pacienteId=` | Lista as dietas de um paciente | Paciente |

Formato de data: `AAAA-MM-DD`. Formato de horário: `HH:mm`.

Exemplo:
```bash
curl -X POST http://localhost:3000/api/pacientes \
  -H "Content-Type: application/json" \
  -d '{"nome":"Maria Silva","telefone":"(21) 99999-8888"}'
```

## 📏 Regras de negócio

**Cadastro de paciente**
- Nome com no mínimo 3 caracteres (espaços não contam).
- Telefone com DDD + número (10 ou 11 dígitos); a máscara é removida antes de salvar.

**Consultas**
- Toda consulta nasce com status `AGENDADA`.
- Data e horário não podem estar no passado.
- Um nutricionista não pode ter duas consultas ativas no mesmo dia e horário. A regra é verificada pelo serviço **e** garantida por um índice único no banco.
- Consultas canceladas liberam o horário.
- Transições de status permitidas:

| Ação | Quem | Status de origem | Novo status |
|---|---|---|---|
| Confirmar | Nutricionista | `AGENDADA`, `ADIADA` | `CONFIRMADA` |
| Adiar | Nutricionista | `AGENDADA`, `CONFIRMADA` | `ADIADA` |
| Reagendar | Administrador | `AGENDADA`, `CONFIRMADA`, `ADIADA` | `AGENDADA` |
| Cancelar | Administrador | `AGENDADA`, `CONFIRMADA`, `ADIADA` | `CANCELADA` |

**Dietas**
- A descrição deve ter no mínimo 10 caracteres.
- Cada paciente tem **uma única dieta ativa**: ao prescrever uma nova, a anterior passa a `ativa = false` e continua no histórico.

## 🗄 Modelo de dados

Cinco coleções no MongoDB (as relações são referências por `ObjectId`):

| Coleção | Campos principais |
|---|---|
| `administradors` | `nome` |
| `pacientes` | `nome`, `telefone`, `administradorId` |
| `nutricionistas` | `nome`, `crn` (único) |
| `consultas` | `pacienteId`, `nutricionistaId`, `data`, `horario`, `status`, `ocupaHorario` |
| `dietas` | `pacienteId`, `nutricionistaId`, `descricao`, `dataInicio`, `ativa` |

O campo `ocupaHorario` é um apoio técnico: fica `false` quando a consulta é cancelada, permitindo que o índice único (nutricionista + data + horário) só valha para consultas ativas.

## 📐 Documentação de modelagem

Os diagramas da pasta [`docs/`](docs/) podem ser abertos no [draw.io](https://app.diagrams.net) (Arquivo → Abrir de → Dispositivo):

- `casos_de_uso_clinica.drawio` — diagrama de casos de uso
- `diagrama_clinica.drawio` — diagrama de classes
- `mer_clinica.drawio` — modelo entidade-relacionamento
- `sequencia_marcar_consulta.drawio` — diagrama de sequência (marcar consulta)
- `wireframe_clinica.drawio` — wireframe das telas

## 🧪 Testes manuais

| ID | Teste | Resultado esperado |
|---|---|---|
| CT01 | Cadastrar paciente com dados válidos | Paciente salvo e listado |
| CT02 | Cadastrar com nome em branco | Mensagem de erro, não salva |
| CT03 | Cadastrar com telefone inválido | Mensagem de erro, não salva |
| CT04 | Marcar consulta com dados válidos | Consulta criada com status `AGENDADA` |
| CT05 | Marcar consulta em horário ocupado | Sistema impede e avisa |
| CT06 | Marcar consulta em data passada | Mensagem de erro, não salva |
| CT07 | Recarregar a página | Dados continuam (gravados no banco) |
| CT08 | Confirmar, adiar, reagendar e cancelar consulta | Status atualizado conforme a tabela de transições |
| CT09 | Prescrever uma segunda dieta | A anterior passa a "encerrada" |

## ⚠️ Limitações e melhorias futuras

- **Sem autenticação:** os perfis são selecionados na própria tela, apenas para demonstração. Uma versão real exigiria login (por exemplo, JWT) e controle de permissões no servidor.
- Marcar a consulta como `REALIZADA` ainda não está disponível na interface.
- Não há testes automatizados nem envio de notificações (e-mail ou SMS).
- Possível evolução: horários de atendimento por nutricionista, edição de pacientes e paginação das listas.

## 👤 Autoria

Projeto acadêmico desenvolvido por Matheus — Análise e Desenvolvimento de Sistemas — Unopar, 2026.
