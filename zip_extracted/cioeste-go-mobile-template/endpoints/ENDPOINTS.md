# 🗺️ Mapa Completo de Endpoints — 3º Circuito Esportivo Cioeste

**Base URL:** `https://cioeste.gamedata.com.br/api/`
**Auth:** `Authorization: Bearer <access_token>`

---

## 🧪 Como usar com o Postman

### 1. Configurar a Base URL como variável de ambiente

1. Abra o Postman e clique em **Environments** (ícone de olho ou menu lateral)
2. Clique em **Add** para criar um novo ambiente, ex: `GameData - Cioeste`
3. Adicione as variáveis:

| Variable | Initial Value | Current Value |
|---|---|---|
| `base_url` | `https://cioeste.gamedata.com.br` | `https://cioeste.gamedata.com.br` |
| `access_token` | *(deixe vazio)* | *(preenchido após login)* |
| `refresh_token` | *(deixe vazio)* | *(preenchido após login)* |

4. Selecione o ambiente criado no canto superior direito do Postman

---

### 2. Fazer login e obter o token

1. Crie uma nova requisição: **POST** `{{base_url}}/api/auth/login/`
2. Vá na aba **Body** → selecione **raw** → tipo **JSON**
3. Cole o body:
```json
{
  "email": "admin@gamedata.com.br",
  "password": "@La#!2026"
}
```
4. Clique em **Send**
5. A resposta retornará `access` e `refresh`. Copie o valor de `access`

**💡 Dica — Salvar o token automaticamente com Script:**

Na aba **Scripts** → **Post-response** da requisição de login, cole:
```javascript
const json = pm.response.json();
pm.environment.set("access_token", json.access);
pm.environment.set("refresh_token", json.refresh);
```
Assim, o token é salvo automaticamente na variável de ambiente toda vez que fizer login.

---

### 3. Autenticar as demais requisições

**Opção A — Por requisição (manual):**
1. Abra qualquer requisição
2. Vá na aba **Authorization**
3. Tipo: **Bearer Token**
4. Token: `{{access_token}}`

**Opção B — Via Collection (recomendado):**
1. Crie uma **Collection** para agrupar todas as requisições
2. Clique na Collection → aba **Authorization**
3. Tipo: **Bearer Token** → Token: `{{access_token}}`
4. Em cada requisição, vá em **Authorization** → selecione **Inherit auth from parent**

---

### 4. Exemplo completo — Listar partidas

| Campo | Valor |
|---|---|
| Método | `GET` |
| URL | `{{base_url}}/api/matches/` |
| Authorization | Bearer Token → `{{access_token}}` |

Parâmetros opcionais (aba **Params**):

| Key | Value |
|---|---|
| `competition` | `1` |
| `status` | `finalizado` |
| `page` | `1` |

---

### 5. Exemplo — Registrar resultado de uma partida

| Campo | Valor |
|---|---|
| Método | `POST` |
| URL | `{{base_url}}/api/matches/1/set_result/` |
| Authorization | Bearer Token → `{{access_token}}` |
| Body (raw JSON) | ver abaixo |

```json
{
  "home_score": 2,
  "away_score": 1,
  "public_count": 150
}
```

---

### 6. Exemplo — Upload de arquivo (súmula)

1. Método: `POST` → `{{base_url}}/api/matches/1/upload_sumula/`
2. Authorization: Bearer Token → `{{access_token}}`
3. Aba **Body** → selecione **form-data**
4. Adicione o campo:

| Key | Type | Value |
|---|---|---|
| `sumula_file` | File | *(selecione o arquivo PDF ou imagem)* |

---

### 7. Renovar o token expirado

O `access_token` expira em ~8 horas. Para renovar sem fazer login novamente:

| Campo | Valor |
|---|---|
| Método | `POST` |
| URL | `{{base_url}}/api/token/refresh/` |
| Body (raw JSON) | `{ "refresh": "{{refresh_token}}" }` |

**Script Post-response para salvar automaticamente:**
```javascript
const json = pm.response.json();
pm.environment.set("access_token", json.access);
```

---

## 🔐 Autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| `POST` | `/api/auth/login/` | Login → retorna `access` + `refresh` |
| `POST` | `/api/token/refresh/` | Renovar token |
| `POST` | `/api/token/blacklist/` | Logout |
| `GET` | `/api/users/me/` | Perfil do usuário logado |

> **Body do login (`POST /api/auth/login/`):**
> ```json
> { "email": "usuario@email.com", "password": "senha" }
> ```
> **Resposta:**
> ```json
> {
>   "access": "<jwt_access_token>",
>   "refresh": "<jwt_refresh_token>",
>   "user": {
>     "id": 1,
>     "email": "usuario@email.com",
>     "role": "admin",
>     "nome": "Nome do Usuário",
>     "sport": "volei",
>     "sports": ["volei"],
>     "genero": "masculino",
>     "team_id": null,
>     "team_name": null,
>     "club_id": null,
>     "club_name": null
>   }
> }
> ```
> ⚠️ **Atenção:** O endpoint `/api/token/` (documentado anteriormente) retorna **404**. O endpoint correto e funcional é `/api/auth/login/`.
| `PUT/PATCH` | `/api/users/update_me/` | Editar perfil |
| `POST` | `/api/users/change_password/` | Alterar senha |
| `GET` | `/api/users/` | Listar usuários (admin) |
| `POST` | `/api/users/` | Criar usuário |
| `GET/PUT/PATCH/DELETE` | `/api/users/{id}/` | Detalhe/editar/excluir usuário |

---

## 📨 Convites

| Método | Endpoint | Descrição |
|---|---|---|
| `POST` | `/api/invite/generate/` | Gerar convite |
| `GET` | `/api/invite/{token}/` | Consultar convite |
| `POST` | `/api/invite/{token}/complete/` | Aceitar/completar convite |

---

## 🏆 Competições

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/competitions/` | Listar competições |
| `POST` | `/api/competitions/` | Criar competição |
| `GET/PUT/PATCH/DELETE` | `/api/competitions/{id}/` | Detalhe/editar/excluir |
| `PATCH` | `/api/competitions/{id}/` | Upload logo (`multipart/form-data`, field: `logo`) |
| `GET` | `/api/competitions/{id}/standings/` | Classificação |
| `GET` | `/api/competitions/{id}/teams/` | Times da competição |
| `POST` | `/api/competitions/{id}/link_team/` | Vincular time |
| `POST` | `/api/competitions/{id}/unlink_team/` | Desvincular time |
| `POST` | `/api/competitions/{id}/save_tiebreak/` | Salvar critérios de desempate |
| `POST` | `/api/competitions/{id}/draw/` | Sorteio de grupos |
| `POST` | `/api/competitions/{id}/draw_bracket/` | Sorteio mata-mata automático |
| `POST` | `/api/competitions/{id}/draw_bracket_manual/` | Sorteio mata-mata manual |

## 🗓️ Rodadas

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/rounds/` | Listar rodadas |
| `POST` | `/api/rounds/` | Criar rodada |
| `GET/PUT/PATCH/DELETE` | `/api/rounds/{id}/` | Detalhe/editar/excluir rodada |

---

## 🏅 Classificação / Standings

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/standings/` | Listar standings |
| `GET/PUT/PATCH` | `/api/standings/{id}/` | Detalhe/editar standing |

---

## 🏟️ Clubes e Times

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/clubs/` | Listar clubes |
| `POST` | `/api/clubs/` | Cadastrar clube |
| `GET/PUT/PATCH/DELETE` | `/api/clubs/{id}/` | Detalhe/editar/excluir clube |
| `GET` | `/api/teams/` | Listar times |
| `POST` | `/api/teams/` | Cadastrar time |
| `GET/PUT/PATCH/DELETE` | `/api/teams/{id}/` | Detalhe/editar/excluir time |
| `PATCH` | `/api/teams/{id}/` | Upload escudo (`multipart/form-data`, field: `shield`) |
| `GET` | `/api/teams/{id}/players/` | Atletas do time |
| `GET` | `/api/teams/{id}/staff/` | Comissão técnica do time |
| `GET` | `/api/teams/{id}/statistics/` | Estatísticas do time |
| `GET` | `/api/teams/dashboard_summary/` | Resumo dashboard do time |

### Cadastrar Time — Parâmetros completos (`POST /api/teams/`)

**Content-Type:** `application/json`

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|---|---|---|---|---|
| `club` | integer | ✅ | ID do clube | `3` |
| `name` | string | ✅ | Nome completo do time | `"OSASCO SUB-17 FEM"` |
| `short_name` | string | | Sigla/abreviação (até 8 chars) | `"OSC-17F"` |
| `sport` | string | ✅ | Modalidade | `"volei"` / `"futebol"` / `"futsal"` / `"basquete"` |
| `genero` | string | ✅ | Gênero | `"masculino"` / `"feminino"` / `"misto"` |
| `category` | string | ✅ | Categoria | `"adulto"` / `"sub17"` / `"sub15"` / `"sub13"` / `"master"` / etc. |
| `city` | string | | Cidade | `"OSASCO"` |
| `venue` | string | | Ginásio / Local de treino (texto livre) | `"GINASIO MUNICIPAL DE OSASCO"` |
| `color` | string | | Cor principal do time (hex) | `"#0f766e"` |
| `logo` | string | | Sigla para avatar (até 4 chars) | `"OSC"` |
| `contact` | string | | Nome do contato responsável | `"JOAO SILVA"` |
| `phone` | string | | Telefone do contato | `"(11) 99999-0000"` |
| `email` | string | | E-mail do time | `"time@clube.com.br"` |
| `founded` | string/null | | Ano de fundação (ISO date) | `"2010-01-01"` ou `null` |

**Exemplo de body:**
```json
{
  "club": 3,
  "name": "OSASCO VOLEI SUB-17 FEM",
  "short_name": "OSC-17F",
  "sport": "volei",
  "genero": "feminino",
  "category": "sub17",
  "city": "OSASCO",
  "venue": "GINASIO MUNICIPAL DE OSASCO",
  "color": "#0f766e",
  "logo": "OSC",
  "contact": "JOAO SILVA",
  "phone": "(11) 99999-0000",
  "email": "time@clube.com.br"
}
```

**Resposta (201 Created):**
```json
{
  "id": 79,
  "club": 3,
  "club_name": "CCPI JANDIRA VOLEIBOL",
  "name": "OSASCO VOLEI SUB-17 FEM",
  "short_name": "OSC-17F",
  "sport": "volei",
  "sport_display": "Vôlei",
  "genero": "masculino",
  "genero_display": "Masculino",
  "category": "adulto",
  "category_display": "Adulto",
  "color": "#1a7f4b",
  "logo": "OSC",
  "shield": null,
  "shield_url": null,
  "city": "JANDIRA",
  "venue": "GINASIO MUNICIPAL DE JANDIRA",
  "contact": "TESTE CONTATO",
  "phone": "(11) 99999-0001",
  "email": "teste@gamedata.com.br",
  "founded": null,
  "is_active": true,
  "staff_members": [],
  "players_count": 0,
  "created_at": "2026-06-01T10:17:40.227414-03:00",
  "updated_at": "2026-06-01T10:17:40.227434-03:00"
}
```

### Upload do Escudo/Logo do Time (`PATCH /api/teams/{id}/`)

**Content-Type:** `multipart/form-data`

| Field | Tipo | Descrição |
|---|---|---|
| `shield` | File (imagem) | Escudo/logo do time. Deve ser uma imagem válida (PNG, JPG, etc.) |

> ⚠️ Usar `PATCH` (não `PUT`) com `multipart/form-data`. É possível enviar outros campos de texto junto no mesmo multipart.

**Resposta:** objeto completo do time atualizado com `shield` e `shield_url` preenchidos.

```json
{
  "shield": "https://cioeste.gamedata.com.br/media/shields/escudo_time.png",
  "shield_url": "https://cioeste.gamedata.com.br/media/shields/escudo_time.png"
}
```

**Exemplo com curl:**
```bash
curl -X PATCH https://cioeste.gamedata.com.br/api/teams/79/ \
  -H "Authorization: Bearer <token>" \
  -F "shield=@/caminho/escudo.png;type=image/png"
```

---

## 👤 Staff (Comissão Técnica)

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/staff/` | Listar membros |
| `POST` | `/api/staff/` | Cadastrar membro |
| `GET/PUT/PATCH/DELETE` | `/api/staff/{id}/` | Detalhe/editar/excluir |

### Cadastrar Membro da Comissão Técnica (`POST /api/staff/`)

**Content-Type:** `application/json`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `team` | integer | ✅ | ID do time |
| `name` | string | ✅ | Nome completo |
| `role` | string | ✅ | Função (ver tabela abaixo) |
| `cpf` | string | | CPF |
| `phone` | string | | Telefone |
| `email` | string | | E-mail |
| `registration` | string | | Registro profissional (ex: FVSP-001) |

### Roles válidos da Comissão Técnica

> ⚠️ Usar exatamente os valores da coluna **`role`** (código). Valores inválidos retornam erro 400.

| `role` (enviar) | `role_display` (retornado) |
|---|---|
| `tecnico` | Técnico |
| `auxiliar` | Auxiliar Técnico |
| `analista` | Analista de Desempenho |
| `preparador` | Preparador Físico |
| `fisio` | Fisioterapeuta |
| `medico` | Médico |
| `dirigente` | Dirigente |
| `outro` | Outro |

> ❌ Não usar: `auxiliar_tecnico`, `preparador_fisico`, `fisioterapeuta` — esses valores são inválidos.

**Exemplo de body:**
```json
{
  "team": 79,
  "name": "CARLOS SILVA",
  "role": "tecnico",
  "phone": "(11) 91111-0001",
  "email": "carlos@clube.com.br",
  "registration": "FVSP-001"
}
```

**Exemplo — criar comissão técnica completa para um time (sequência de POSTs):**
```json
[
  { "team": 79, "name": "CARLOS SILVA",    "role": "tecnico",    "phone": "(11) 91111-0001", "registration": "FVSP-001" },
  { "team": 79, "name": "MARINA SOUZA",    "role": "auxiliar",   "phone": "(11) 91111-0002" },
  { "team": 79, "name": "PEDRO LIMA",      "role": "analista",   "phone": "(11) 91111-0003" },
  { "team": 79, "name": "JESSICA ROCHA",   "role": "preparador", "phone": "(11) 91111-0004" },
  { "team": 79, "name": "DR. ANTONIO",     "role": "fisio",      "phone": "(11) 91111-0005" },
  { "team": 79, "name": "DRA. LUCIA FARIA","role": "medico",     "phone": "(11) 91111-0006" },
  { "team": 79, "name": "ROBERTO CAMPOS",  "role": "dirigente",  "phone": "(11) 91111-0007" },
  { "team": 79, "name": "PAULO OUTROS",    "role": "outro",      "phone": "(11) 91111-0008" }
]
```

---

### ✅ Exemplo Completo — Criar Time com Ginásio, Escudo e Comissão Técnica

> Testado em 01/06/2026. Time de teste criado: ID `79` — **CCPI JANDIRA TESTE COMPLETO**

**Passo 1 — Criar o time (JSON):**
```bash
POST /api/teams/
Content-Type: application/json

{
  "club": 3,
  "name": "CCPI JANDIRA TESTE COMPLETO",
  "short_name": "JAND TST",
  "sport": "volei",
  "genero": "masculino",
  "category": "adulto",
  "city": "JANDIRA",
  "venue": "GINASIO MUNICIPAL DE JANDIRA",
  "color": "#1a7f4b",
  "logo": "JT",
  "contact": "TESTE CONTATO",
  "phone": "(11) 99999-0001",
  "email": "teste@gamedata.com.br"
}
```
→ Retorna o time com `id` gerado automaticamente (ex: `79`), `shield: null`.

**Passo 2 — Upload do escudo (multipart):**
```bash
PATCH /api/teams/79/
Content-Type: multipart/form-data

shield: <arquivo_imagem.png>
```
→ Retorna o time atualizado com `shield_url` preenchido.

**Passo 3 — Cadastrar cada membro da comissão (1 POST por membro):**
```bash
POST /api/staff/
Content-Type: application/json

{ "team": 79, "name": "CARLOS SILVA", "role": "tecnico", "phone": "(11) 91111-0001", "registration": "FVSP-001" }
```

**Resultado final do time (GET /api/teams/79/):**
```json
{
  "id": 79,
  "name": "CCPI JANDIRA TESTE COMPLETO",
  "venue": "GINASIO MUNICIPAL DE JANDIRA",
  "shield_url": "https://cioeste.gamedata.com.br/media/shields/test_shield2.png",
  "staff_members": [
    { "id": 94, "role": "tecnico",    "role_display": "Técnico",               "name": "CARLOS SILVA" },
    { "id": 102,"role": "auxiliar",   "role_display": "Auxiliar Técnico",      "name": "MARINA SOUZA" },
    { "id": 95, "role": "analista",   "role_display": "Analista de Desempenho","name": "PEDRO LIMA" },
    { "id": 103,"role": "preparador", "role_display": "Preparador Físico",     "name": "JESSICA ROCHA" },
    { "id": 104,"role": "fisio",      "role_display": "Fisioterapeuta",        "name": "DR. ANTONIO MELO" },
    { "id": 96, "role": "medico",     "role_display": "Médico",                "name": "DRA. LUCIA FARIA" },
    { "id": 97, "role": "dirigente",  "role_display": "Dirigente",             "name": "ROBERTO CAMPOS" },
    { "id": 98, "role": "outro",      "role_display": "Outro",                 "name": "PAULO OUTROS" }
  ]
}
```

---

## ⚽ Atletas

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/players/` | Listar atletas |
| `POST` | `/api/players/` | Cadastrar atleta |
| `GET/PUT/PATCH/DELETE` | `/api/players/{id}/` | Detalhe/editar/excluir atleta |
| `GET` | `/api/players/{id}/statistics/` | Estatísticas do atleta por competição |
| `GET` | `/api/players/available/` | Atletas disponíveis (sem time) |
| `POST` | `/api/players/{id}/add_team/` | Vincular atleta a time adicional |
| `POST` | `/api/players/{id}/remove_team/` | Desvincular atleta de time adicional |

---

## 🏆 Artilheiros / Pontuadores — Ranking por Esporte

```
GET /api/players/ranking/?competition={id}&sort={goals|assists}
```

**Parâmetros:**

| Parâmetro | Obrigatório | Valores | Padrão |
|---|---|---|---|
| `competition` | ✅ Sim | ID da competição | — |
| `sort` | Não | `goals` ou `assists` | `goals` |

**O campo `sort=goals` mapeia por esporte:**

| Esporte | `sort=goals` (Artilheiro) | `sort=assists` (Assistências / 2º stat) |
|---|---|---|
| 🏐 **Vôlei** | Aces | Bloqueios |
| ⚽ **Futebol** | Gols | Assistências |
| 🥅 **Futsal** | Gols | Assistências |
| 🏀 **Basquete** | Pontos | Assistências |

**Resposta (top 20):**
```json
[
  {
    "player_id": 42,
    "name": "João Silva",
    "team": "Osasco Sub-17",
    "team_color": "#0f766e",
    "position": "PON",
    "matches": 5,
    "goals": 12,
    "assists": 3,
    "rating": 0,
    "score": 0
  }
]
```

> ⚠️ O campo retornado sempre se chama `goals` no JSON, independente do esporte. No vôlei ele representa aces; no basquete, pontos.

---

## 📊 Estatísticas de Atletas

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/player-stats/` | Listar estatísticas |
| `GET/PUT/PATCH` | `/api/player-stats/{id}/` | Detalhe/editar estatística |

---

## 🔄 Transferências

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/transfers/` | Listar transferências |
| `POST` | `/api/transfers/` | Solicitar transferência |
| `GET/PUT/PATCH/DELETE` | `/api/transfers/{id}/` | Detalhe/editar/excluir |
| `POST` | `/api/transfers/{id}/approve/` | Aprovar transferência |
| `POST` | `/api/transfers/{id}/reject/` | Rejeitar transferência |

---

## 🚫 Suspensões

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/suspensions/` | Listar suspensões |
| `POST` | `/api/suspensions/` | Criar suspensão |
| `GET/PUT/PATCH/DELETE` | `/api/suspensions/{id}/` | Detalhe/editar/excluir |
| `POST` | `/api/suspensions/{id}/clear/` | Marcar suspensão como cumprida |
| `GET` | `/api/suspensions/by_competition/` | Suspensões ativas agrupadas por competição |

**Filtros úteis:** `?competition={id}` · `?active=true` · `?sport=futebol`

---

## ⚽ Partidas

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/matches/` | Listar partidas |
| `POST` | `/api/matches/` | Criar partida |
| `GET/PUT/PATCH/DELETE` | `/api/matches/{id}/` | Detalhe/editar/excluir partida |
| `POST` | `/api/matches/{id}/set_result/` | Registrar placar / finalizar |
| `POST` | `/api/matches/{id}/reopen/` | Reabrir partida |
| `POST` | `/api/matches/{id}/add_event/` | Adicionar evento (gol, cartão, sub...) |
| `POST` | `/api/matches/{id}/save_sumula/` | Marcar súmula como salva |
| `POST` | `/api/matches/{id}/upload_sumula/` | Upload arquivo da súmula |
| `POST` | `/api/matches/{id}/add_photo/` | Adicionar foto do local |
| `GET` | `/api/matches/calendar/` | Calendário de partidas |
| `GET` | `/api/matches/dashboard_stats/` | Stats para o dashboard |

---

## 📋 Súmula — Fluxo Completo

A súmula é montada a partir de múltiplos endpoints. Sequência para a tela de súmula no app:

### 1. Carregar dados da partida
```
GET /api/matches/{id}/
```
Retorna: `id, home_team, away_team, competition, date, time, venue, status, home_score, away_score, round_number, referee, delegate, observations, events[], referees[], sumula_uploaded, sumula_approved`

### 2. Carregar atletas e comissão técnica de cada time
```
GET /api/teams/{home_team_id}/players/
GET /api/teams/{away_team_id}/players/
GET /api/teams/{home_team_id}/staff/
GET /api/teams/{away_team_id}/staff/
```

### 3. Adicionar evento na súmula
```
POST /api/matches/{id}/add_event/
```
**Body:**
```json
{
  "event_type": "goal",
  "team": 1,
  "player": 10,
  "player_name": "João Silva",
  "staff_member": null,
  "period": 1,
  "minute": 23,
  "detail": ""
}
```

### 4. Editar evento existente
```
PATCH /api/events/{event_id}/
```
**Body:** mesmos campos do add_event (apenas os que deseja alterar)

### 5. Excluir evento
```
DELETE /api/events/{event_id}/
```

### 6. Gerenciar árbitros da partida
```
GET    /api/match-referees/?match={id}    → listar árbitros da partida
POST   /api/match-referees/               → adicionar árbitro
DELETE /api/match-referees/{id}/          → remover árbitro
```
**Body do POST:**
```json
{
  "match": 1,
  "referee": 5,
  "referee_name": "Carlos Souza",
  "role": "principal"
}
```
**Roles disponíveis:** `principal` · `assistente1` · `assistente2` · `quarto` · `cronometrista` · `anotador`

### 7. Finalizar partida (registrar placar)
```
POST /api/matches/{id}/set_result/
```
**Body (futebol/futsal/basquete):**
```json
{
  "home_score": 2,
  "away_score": 1,
  "public_count": 150
}
```
**Body (vôlei — inclui sets):**
```json
{
  "home_score": 2,
  "away_score": 1,
  "public_count": 80,
  "sets": [
    {"set_number": 1, "home_score": 25, "away_score": 18},
    {"set_number": 2, "home_score": 22, "away_score": 25},
    {"set_number": 3, "home_score": 15, "away_score": 10}
  ]
}
```

### 8. Reabrir partida para correção
```
POST /api/matches/{id}/reopen/
```

### 9. Marcar súmula como enviada (aprovação)
```
POST /api/matches/{id}/save_sumula/
```

### 10. Upload do arquivo físico da súmula
```
POST /api/matches/{id}/upload_sumula/
Content-Type: multipart/form-data
```
**Form field:** `sumula_file` (PDF ou imagem)

---

### ⚠️ Exportar / Imprimir PDF — NÃO tem endpoint

A geração do PDF da súmula é feita **inteiramente no cliente (frontend)**. O app monta o HTML com os dados já carregados e usa a API nativa de impressão do dispositivo.

No app Android, você deve implementar essa geração localmente. Fluxo recomendado:

1. Carregar os dados via `GET /api/matches/{id}/` + players + staff (passos 1 e 2 acima)
2. Montar o layout da súmula em memória (com os dados retornados)
3. Gerar o PDF localmente usando uma biblioteca como:
   - **iText / PdfDocument** (Android nativo)
   - **WebView + PrintManager** (renderiza HTML e imprime)
   - **Mozilla PDF.js** (se usar WebView)
4. Compartilhar ou imprimir via `ShareCompat` / `PrintHelper`

**Opções de súmula disponíveis no sistema web:**

| Opção | Descrição |
|---|---|
| 🖨️ **Exportar PDF** (súmula preenchida) | Gera HTML com todos os eventos, escalações e placar da partida |
| 🖨️ **Súmula em branco — Vôlei** | Template vazio para preencher à mão |
| 📊 **Súmula em branco — Excel (Vôlei)** | Template em formato tabela HTML |
| 🖨️ **Súmula em branco — Futebol CBF** | Template padrão CBF para preencher à mão |

---

### Tipos de Evento (`event_type`) completos

| Código | Descrição | Esporte |
|---|---|---|
| `goal` | Gol | Futebol / Futsal |
| `own_goal` | Gol contra | Futebol / Futsal |
| `yellow` | Cartão amarelo | Futebol / Futsal |
| `red` | Cartão vermelho | Futebol / Futsal |
| `sub_in` | Substituição (entrada) | Futebol / Futsal |
| `sub_out` | Substituição (saída) | Futebol / Futsal |
| `foul` | Falta | Futebol / Futsal |
| `assist` | Assistência | Futebol / Futsal |
| `ace` | Ace | Vôlei |
| `block` | Bloqueio | Vôlei |
| `attack` | Ataque | Vôlei |
| `timeout` | Parada técnica | Vôlei |
| `sanction` | Sanção CBV | Vôlei |
| `pts2` | 2 pontos | Basquete |
| `pts3` | 3 pontos | Basquete |
| `free_throw` | Lance livre | Basquete |
| `motm` | Melhor em campo/quadra | Todos |

---

## 📋 Eventos de Partida

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/events/` | Listar eventos |
| `POST` | `/api/events/` | Criar evento |
| `GET/PUT/PATCH/DELETE` | `/api/events/{id}/` | Detalhe/editar/excluir evento |

---

## 🏟️ Locais (Venues)

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/venues/` | Listar locais |
| `POST` | `/api/venues/` | Cadastrar local |
| `GET/PUT/PATCH/DELETE` | `/api/venues/{id}/` | Detalhe/editar/excluir |
| `POST` | `/api/venues/{id}/add_photo/` | Adicionar foto (`multipart/form-data`, fields: `photo`, `caption`) |
| `GET` | `/api/venue-photos/` | Listar fotos |
| `DELETE` | `/api/venue-photos/{id}/` | Excluir foto |

---

## 🧑‍⚖️ Árbitros

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/referees/` | Listar árbitros |
| `POST` | `/api/referees/` | Cadastrar árbitro |
| `GET/PUT/PATCH/DELETE` | `/api/referees/{id}/` | Detalhe/editar/excluir |

---

## 🔔 Notificações

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/notifications/` | Listar notificações |
| `GET` | `/api/notifications/unread_count/` | Contagem não lidas |
| `POST` | `/api/notifications/mark_all_read/` | Marcar todas como lidas |
| `DELETE` | `/api/notifications/clear_read/` | Apagar lidas |

---

## ✅ Aprovações

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/approvals/` | Listar aprovações pendentes |
| `POST` | `/api/approvals/{id}/approve/` | Aprovar item |
| `POST` | `/api/approvals/{id}/reject/` | Rejeitar item |
| `POST` | `/api/approvals/bulk_approve/` | Aprovar em massa |
| `POST` | `/api/approvals/bulk_reject/` | Rejeitar em massa |
| `GET` | `/api/approvals/pending_count/` | Contagem pendentes |

---

## 📈 Dashboard

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/dashboard/` | Dados gerais do dashboard |
| `GET` | `/api/matches/dashboard_stats/` | Top gols, cartões, assistências |
| `GET` | `/api/teams/dashboard_summary/` | Resumo por time |

---

## ⚙️ Configurações do Sistema

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/system-config/` | Listar configurações |
| `PUT/PATCH` | `/api/system-config/{id}/` | Editar configuração |
| `POST` | `/api/system-config/bulk_update/` | Atualizar várias configs |

---

## 📝 Auditoria

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/api/audit-logs/` | Listar logs de auditoria |

---

## 🔍 Filtros Globais

Todos os endpoints de listagem aceitam os seguintes parâmetros de query:

| Parâmetro | Exemplo | Descrição |
|---|---|---|
| `page` | `?page=2` | Paginação |
| `search` | `?search=jandira` | Busca por nome |
| `competition` | `?competition=1` | Filtrar por competição |
| `sport` | `?sport=futebol` | Filtrar por modalidade |
| `team` | `?team=3` | Filtrar por time |
| `status` | `?status=finalizado` | Filtrar por status |

---

*Total: ~85 endpoints — 3º Circuito Esportivo Cioeste · GameData*
