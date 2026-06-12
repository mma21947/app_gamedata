# Plano de Integração — Lousa Tática no App Mobile CIOESTE

## 1. Objetivo

Adicionar ao app mobile do CIOESTE uma tela de **Lousa Tática**, semelhante às lousas usadas por treinadores de futebol, vôlei, basquete, futsal e outras modalidades.

A lousa permitirá que o técnico:

- escolha a modalidade esportiva;
- escolha o seu time;
- escolha o time adversário;
- visualize os jogadores dos dois times;
- arraste os jogadores para suas posições;
- desenhe riscos, linhas táticas e movimentações;
- crie setas para indicar deslocamentos;
- apague linhas ou limpe toda a lousa;
- salve a estratégia montada para uso posterior.

O recurso será acessado por um novo botão no grupo de botões inferiores do app.

---

## 2. Estrutura atual identificada no app

Com base no projeto analisado, a estrutura principal do app contém arquivos como:

```txt
App.tsx
src/
  api/client.ts
  components/
  navigation/RootNavigator.tsx
  screens/
    DashboardScreen.tsx
    AthletesScreen.tsx
    TeamsScreen.tsx
    TeamCreateScreen.tsx
    TeamEditScreen.tsx
    PlayerCreateScreen.tsx
    PlayerEditScreen.tsx
    SumulasScreen.tsx
  img/
    fundos_lousa/
      campo_futebol.jpg
      quadra_volei.jpg
  theme/colors.ts
  types/models.ts
```

A nova funcionalidade deve ser integrada principalmente em:

```txt
src/navigation/RootNavigator.tsx
src/screens/
src/components/
src/api/
src/types/
```

---

## 3. Uso do SVG criado para o app

Como já foi criado um SVG próprio para ser usado no app, ele deve substituir ou complementar as imagens atuais da pasta:

```txt
src/img/fundos_lousa/
```

Sugestão de organização:

```txt
src/
  img/
    fundos_lousa/
      campo_futebol.svg
      quadra_volei.svg
      quadra_basquete.svg
      quadra_futsal.svg
      quadra_handebol.svg
```

Caso inicialmente exista apenas um SVG, ele pode ser usado como fundo principal da lousa.

Exemplo:

```txt
src/img/fundos_lousa/lousa_futebol.svg
```

### Recomendação técnica

Para usar SVG no React Native/Expo, instalar:

```bash
npx expo install react-native-svg
```

Dependendo da configuração do projeto, também pode ser necessário usar:

```bash
npm install react-native-svg-transformer
```

Com isso, o SVG poderá ser importado como componente ou renderizado dentro da tela.

---

## 4. Novo botão no menu inferior

Adicionar um novo botão no menu inferior do app, junto com os botões já existentes.

Sugestão de menu:

```txt
Início | Times | Atletas | Súmulas | Lousa
```

O novo botão deve abrir a tela:

```txt
TacticalBoardScreen
```

Arquivo de navegação a alterar:

```txt
src/navigation/RootNavigator.tsx
```

Exemplo conceitual:

```tsx
<Tab.Screen
  name="TacticalBoard"
  component={TacticalBoardScreen}
  options={{
    title: 'Lousa',
    tabBarIcon: ({ color, size }) => (
      <MaterialIcons name="sports-soccer" size={size} color={color} />
    ),
  }}
/>
```

---

## 5. Nova tela principal

Criar o arquivo:

```txt
src/screens/TacticalBoardScreen.tsx
```

Essa tela será responsável por:

- selecionar modalidade;
- selecionar time principal;
- selecionar adversário;
- exibir o SVG da lousa;
- posicionar jogadores;
- controlar modos de edição;
- permitir desenho livre;
- permitir criação de setas;
- apagar desenhos;
- salvar a lousa.

---

## 6. Layout sugerido da tela

Estrutura visual da tela:

```txt
------------------------------------------------
Topo
[Lousa Tática]

Filtros:
[Modalidade] [Meu Time] [Adversário]

------------------------------------------------
Área da lousa
SVG do campo/quadra como fundo

Jogadores do meu time
Jogadores adversários
Linhas, rabiscos e setas

------------------------------------------------
Ferramentas:
[Mover] [Caneta] [Seta] [Borracha] [Limpar] [Salvar]
```

No mobile, os botões de ferramenta podem ficar em uma barra horizontal rolável:

```txt
[Mover] [Caneta] [Seta] [Borracha] [Limpar] [Resetar] [Salvar]
```

---

## 7. Modalidades esportivas

A estrutura deve ser preparada para múltiplas modalidades:

```ts
const SPORTS = [
  {
    id: 'futebol',
    label: 'Futebol',
    svg: 'campo_futebol.svg',
  },
  {
    id: 'volei',
    label: 'Vôlei',
    svg: 'quadra_volei.svg',
  },
  {
    id: 'basquete',
    label: 'Basquete',
    svg: 'quadra_basquete.svg',
  },
  {
    id: 'futsal',
    label: 'Futsal',
    svg: 'quadra_futsal.svg',
  },
  {
    id: 'handebol',
    label: 'Handebol',
    svg: 'quadra_handebol.svg',
  },
];
```

Na primeira versão, o app pode começar apenas com a modalidade correspondente ao SVG já criado.

---

## 8. Jogadores arrastáveis

Cada jogador será exibido sobre a lousa como um item arrastável.

Exemplo visual:

```txt
  10
Marcelo
```

Ou uma versão compacta:

```txt
10
```

### Diferenciação entre times

Para evitar depender somente de cores, principalmente pensando em acessibilidade, usar também diferenças visuais:

```txt
Meu time:
- círculo com borda sólida;
- nome ou número do jogador;
- identificação "T".

Adversário:
- círculo com borda tracejada;
- nome ou número do jogador;
- identificação "A".
```

Exemplo de tipo TypeScript:

```ts
type TacticalPlayer = {
  id: string;
  playerId?: number;
  name: string;
  number?: string;
  teamType: 'home' | 'opponent';
  x: number;
  y: number;
};
```

---

## 9. Movimentação dos jogadores

A movimentação dos jogadores pode ser feita com:

### Opção simples

```txt
PanResponder
Animated.View
```

Vantagens:

- implementação mais simples;
- menor dependência de bibliotecas;
- suficiente para a primeira versão.

### Opção mais robusta

```txt
react-native-gesture-handler
react-native-reanimated
```

Vantagens:

- melhor desempenho;
- movimentação mais fluida;
- mais adequado para muitos jogadores na tela.

### Recomendação

Começar com `PanResponder` para validar a funcionalidade. Depois, se a lousa ficar pesada ou com muitos elementos, evoluir para `react-native-gesture-handler` e `react-native-reanimated`.

---

## 10. Desenho das linhas táticas

A lousa deve ter uma camada de desenho por cima do SVG.

Estrutura em camadas:

```txt
Container da lousa
  Fundo SVG do campo/quadra
  Camada SVG para linhas, rabiscos e setas
  Jogadores arrastáveis
```

Biblioteca recomendada:

```bash
npx expo install react-native-svg
```

Tipo para os desenhos:

```ts
type DrawingPath = {
  id: string;
  type: 'free' | 'arrow';
  points: { x: number; y: number }[];
  color: string;
  strokeWidth: number;
};
```

---

## 11. Modos da lousa

A tela deve trabalhar com modos de edição:

```ts
type BoardMode = 'move' | 'draw' | 'arrow' | 'erase';
```

### Modo mover

Permite arrastar jogadores.

```txt
Ferramenta: Mover
Função: reposicionar jogadores no campo/quadra
```

### Modo caneta

Permite desenhar livremente.

```txt
Ferramenta: Caneta
Função: riscar movimentações, áreas de marcação e instruções
```

### Modo seta

Permite criar uma seta de um ponto inicial até um ponto final.

```txt
Ferramenta: Seta
Função: indicar deslocamento, passe, cobertura ou ataque
```

### Modo borracha

Permite apagar linhas ou setas.

```txt
Ferramenta: Borracha
Função: remover desenhos específicos ou áreas tocadas
```

---

## 12. Ferramentas da lousa

Ferramentas mínimas da primeira versão:

| Ferramenta | Função |
|---|---|
| Mover | Arrastar jogadores |
| Caneta | Desenhar livremente |
| Seta | Criar setas táticas |
| Borracha | Apagar linhas |
| Limpar | Apagar todos os desenhos |
| Resetar | Voltar jogadores para posição inicial |
| Salvar | Salvar a estratégia |

Ferramentas futuras:

| Ferramenta | Função |
|---|---|
| Cor da linha | Alterar cor do desenho |
| Espessura | Alterar espessura da linha |
| Texto | Inserir observações na lousa |
| Exportar | Gerar imagem da lousa |
| Compartilhar | Enviar imagem por WhatsApp ou outro app |

---

## 13. Escolha do time e adversário

O app já possui telas relacionadas a times e atletas:

```txt
TeamsScreen.tsx
AthletesScreen.tsx
TeamCreateScreen.tsx
PlayerCreateScreen.tsx
```

A lousa deve reaproveitar esses cadastros.

Fluxo sugerido:

```txt
1. Usuário abre a tela Lousa.
2. Seleciona a modalidade.
3. Seleciona o seu time.
4. Seleciona o adversário.
5. O app carrega os jogadores dos dois times.
6. Os jogadores aparecem na lousa.
7. O técnico arrasta cada jogador para sua posição.
8. O técnico desenha jogadas, linhas e setas.
9. O técnico salva a lousa.
```

Caso o adversário não esteja cadastrado, adicionar no futuro:

```txt
+ Criar adversário rápido
```

Ou permitir adversário manual com jogadores genéricos:

```txt
Adv 1
Adv 2
Adv 3
Adv 4
...
```

---

## 14. Componentes recomendados

Criar uma pasta específica para os componentes da lousa:

```txt
src/components/tactical/
```

Arquivos sugeridos:

```txt
src/components/tactical/TacticalBoardCanvas.tsx
src/components/tactical/DraggablePlayer.tsx
src/components/tactical/DrawingLayer.tsx
src/components/tactical/BoardToolbar.tsx
src/components/tactical/TeamSelector.tsx
src/components/tactical/SportSelector.tsx
```

### Responsabilidade de cada componente

#### TacticalBoardCanvas.tsx

Responsável pela área principal da lousa.

Deve renderizar:

- fundo em SVG;
- jogadores;
- camada de desenho;
- controle de toques.

#### DraggablePlayer.tsx

Responsável por exibir e movimentar cada jogador.

Deve receber:

- dados do jogador;
- posição atual;
- tipo do time;
- função para atualizar posição.

#### DrawingLayer.tsx

Responsável pelos desenhos.

Deve controlar:

- linhas livres;
- setas;
- borracha;
- limpeza da lousa.

#### BoardToolbar.tsx

Responsável pelos botões de ferramenta.

Deve exibir:

- mover;
- caneta;
- seta;
- borracha;
- limpar;
- resetar;
- salvar.

#### TeamSelector.tsx

Responsável por selecionar:

- time principal;
- time adversário.

#### SportSelector.tsx

Responsável por selecionar a modalidade esportiva.

---

## 15. Organização final dos arquivos

Sugestão de estrutura:

```txt
src/
  screens/
    TacticalBoardScreen.tsx

  components/
    tactical/
      TacticalBoardCanvas.tsx
      DraggablePlayer.tsx
      DrawingLayer.tsx
      BoardToolbar.tsx
      TeamSelector.tsx
      SportSelector.tsx

  types/
    tactical.ts

  api/
    tacticalBoardService.ts

  img/
    fundos_lousa/
      lousa_futebol.svg
      quadra_volei.svg
      quadra_basquete.svg
```

---

## 16. Tipos TypeScript sugeridos

Criar o arquivo:

```txt
src/types/tactical.ts
```

Conteúdo sugerido:

```ts
export type BoardMode = 'move' | 'draw' | 'arrow' | 'erase';

export type TacticalSport =
  | 'futebol'
  | 'volei'
  | 'basquete'
  | 'futsal'
  | 'handebol';

export type TacticalPoint = {
  x: number;
  y: number;
};

export type TacticalPlayer = {
  id: string;
  playerId?: number;
  name: string;
  number?: string;
  teamType: 'home' | 'opponent';
  x: number;
  y: number;
};

export type DrawingPath = {
  id: string;
  type: 'free' | 'arrow';
  points: TacticalPoint[];
  color: string;
  strokeWidth: number;
};

export type TacticalBoardState = {
  id?: number;
  name: string;
  sport: TacticalSport;
  teamId?: number;
  opponentTeamId?: number;
  players: TacticalPlayer[];
  drawings: DrawingPath[];
};
```

---

## 17. Serviço de API no app

Criar o arquivo:

```txt
src/api/tacticalBoardService.ts
```

Funções sugeridas:

```ts
export async function getTacticalBoards() {}

export async function getTacticalBoardById(id: number) {}

export async function saveTacticalBoard(data: TacticalBoardState) {}

export async function updateTacticalBoard(id: number, data: TacticalBoardState) {}

export async function deleteTacticalBoard(id: number) {}

export async function getPlayersByTeam(teamId: number) {}
```

Essas funções devem usar o cliente HTTP existente:

```txt
src/api/client.ts
```

---

## 18. Estrutura de dados para salvar a lousa

Exemplo de JSON salvo:

```json
{
  "name": "Marcação pressão contra Time B",
  "sport": "futebol",
  "team_id": 1,
  "opponent_team_id": 2,
  "players": [
    {
      "player_id": 10,
      "name": "Marcelo",
      "number": "10",
      "team_type": "home",
      "x": 120,
      "y": 300
    },
    {
      "player_id": 22,
      "name": "Adversário 1",
      "number": "7",
      "team_type": "opponent",
      "x": 200,
      "y": 180
    }
  ],
  "drawings": [
    {
      "type": "arrow",
      "points": [
        { "x": 100, "y": 200 },
        { "x": 250, "y": 120 }
      ],
      "color": "#ffffff",
      "stroke_width": 4
    }
  ]
}
```

---

## 19. Backend Django sugerido

Se o backend for em Django, criar modelos parecidos com:

```py
class TacticalBoard(models.Model):
    name = models.CharField(max_length=150)
    sport = models.CharField(max_length=50)
    team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name='tactical_boards'
    )
    opponent_team = models.ForeignKey(
        Team,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='opponent_tactical_boards'
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class TacticalBoardData(models.Model):
    board = models.OneToOneField(
        TacticalBoard,
        on_delete=models.CASCADE,
        related_name='data'
    )
    players_positions = models.JSONField(default=list)
    drawings = models.JSONField(default=list)
```

Usar `JSONField` facilita salvar posições e desenhos sem criar muitas tabelas auxiliares.

---

## 20. Endpoints sugeridos

```txt
GET    /api/tactical-boards/
POST   /api/tactical-boards/
GET    /api/tactical-boards/{id}/
PUT    /api/tactical-boards/{id}/
DELETE /api/tactical-boards/{id}/
GET    /api/teams/{id}/players/
GET    /api/teams/?sport=futebol
```

### Salvar lousa

```txt
POST /api/tactical-boards/
```

### Atualizar lousa

```txt
PUT /api/tactical-boards/{id}/
```

### Carregar jogadores do time

```txt
GET /api/teams/{id}/players/
```

---

## 21. Funcionalidades da primeira versão

A primeira versão deve focar no essencial:

```txt
1. Botão "Lousa" no menu inferior.
2. Tela TacticalBoardScreen.
3. Uso do SVG como fundo.
4. Jogadores fictícios na tela.
5. Arrastar jogadores.
6. Desenhar linhas livres.
7. Criar setas simples.
8. Limpar desenhos.
9. Selecionar time e adversário.
10. Salvar a lousa.
```

---

## 22. Funcionalidades futuras

Depois da primeira versão funcionando, evoluir com:

```txt
1. Exportar a lousa como imagem.
2. Compartilhar no WhatsApp.
3. Criar biblioteca de jogadas.
4. Criar lousas por treino.
5. Criar lousas por partida.
6. Duplicar lousas.
7. Adicionar textos na lousa.
8. Animação de movimentação dos jogadores.
9. Camadas de jogada por tempo.
10. Permissões por técnico.
11. Histórico de versões da lousa.
12. Modo apresentação em tela cheia.
```

---

## 23. Ordem recomendada de implementação

### Etapa 1 — Navegação

- Criar `TacticalBoardScreen.tsx`.
- Registrar a tela no `RootNavigator.tsx`.
- Adicionar botão "Lousa" no menu inferior.

### Etapa 2 — Fundo SVG

- Adicionar o SVG criado em `src/img/fundos_lousa/`.
- Renderizar o SVG na tela.
- Ajustar proporção para diferentes tamanhos de celular.

### Etapa 3 — Jogadores fictícios

- Criar componente `DraggablePlayer.tsx`.
- Criar jogadores de teste.
- Permitir arrastar jogadores na lousa.

### Etapa 4 — Ferramentas

- Criar `BoardToolbar.tsx`.
- Adicionar botões:
  - mover;
  - caneta;
  - seta;
  - borracha;
  - limpar;
  - salvar.

### Etapa 5 — Desenho

- Criar `DrawingLayer.tsx`.
- Implementar desenho livre.
- Implementar setas.
- Implementar limpeza de desenhos.

### Etapa 6 — Times e adversários

- Criar seleção de time.
- Criar seleção de adversário.
- Buscar atletas reais do cadastro.
- Separar visualmente time principal e adversário.

### Etapa 7 — Salvamento

- Criar serviço `tacticalBoardService.ts`.
- Criar endpoints no backend.
- Salvar posições dos jogadores.
- Salvar desenhos.
- Permitir carregar lousas salvas.

---

## 24. Cuidados técnicos

### Proporção do SVG

O SVG precisa manter proporção correta na tela.

Recomendações:

- usar `viewBox`;
- evitar medidas fixas absolutas;
- ajustar com `width="100%"` e `height="100%"`;
- preservar proporção com `preserveAspectRatio`.

### Coordenadas dos jogadores

É melhor salvar posições em porcentagem, e não em pixels.

Exemplo:

```json
{
  "x": 42.5,
  "y": 68.0
}
```

Assim, a lousa funciona melhor em celulares com tamanhos diferentes.

### Acessibilidade visual

Evitar depender só de cores para diferenciar jogadores.

Usar também:

- bordas diferentes;
- letras;
- ícones;
- siglas;
- padrões.

### Performance

Evitar redesenhar toda a tela a cada pequeno movimento.

Separar:

- estado dos jogadores;
- estado dos desenhos;
- toolbar;
- seletores.

---

## 25. Resumo final

A Lousa Tática será uma nova tela do app CIOESTE, acessada pelo menu inferior através do botão **Lousa**.

Ela usará o SVG criado como fundo do campo ou quadra, terá jogadores arrastáveis dos dois times, ferramentas para desenho livre, setas, borracha, limpeza da tela e salvamento da estratégia.

A primeira versão pode começar com dados fictícios e funcionamento local. Depois, deve ser integrada aos cadastros reais de times e atletas já existentes no app, permitindo salvar e carregar lousas pelo backend Django.

Estrutura recomendada:

```txt
src/screens/TacticalBoardScreen.tsx
src/components/tactical/
src/types/tactical.ts
src/api/tacticalBoardService.ts
src/img/fundos_lousa/
```

Essa abordagem mantém a funcionalidade organizada, expansível e preparada para diferentes modalidades esportivas.
