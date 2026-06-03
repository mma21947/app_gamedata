# Cioeste GO Mobile Template — Expo SDK 54

Template React Native/Expo para usuário não administrador do sistema Cioeste GO.

## Recursos incluídos

- Login com JWT em `/api/auth/login/`
- Dashboard mobile
- Listagem de equipes
- Botão `Novo Time`
- Edição/cadastro de equipe em `/api/teams/` e `/api/teams/{id}/`
- Comissão técnica dentro da edição da equipe usando `/api/staff/`
- Listagem de atletas
- Botão `Novo Atleta`
- Edição/cadastro de atleta em `/api/players/` e `/api/players/{id}/`
- Listagem de súmulas e partidas
- Tema escuro inspirado no sistema web

## Instalação

```bash
npm install
npx expo start
```

## Observações

O template está alinhado com Expo SDK 54. Algumas chaves dos bodies (`name`, `city`, `gender`, etc.) podem precisar ser ajustadas aos nomes exatos dos serializers do Django REST Framework caso o backend utilize campos em português.
