# Pauta: Quem mora neste PC?

## Ângulos considerados

1. **O Chio se apresenta e guarda uma pergunta: o que ele para pra pedir? (recomendado)** Tem personagem, tensão e final em um minuto, e mostra o que o separa de um chat comum: ele monta uma equipe e devolve a decisão para você.
2. **"Transformei o Claude Code numa guilda de RPG."** Boa analogia, mas fala mais do Matheus construindo do que do Chio. Fica como uma cena.
3. **Tour pelas telas do app.** Mostra mais recursos e prende menos. Serve melhor para um long-form.

## Pauta fechada

| Item | Definição |
|---|---|
| Tema | Quem é o Chio e o que ele faz dentro do PC |
| Ângulo | explicar |
| Promessa | Em 60 s você entende quem é o Chio, quem trabalha com ele e em que momento ele para e pede a sua decisão |
| Para quem | Quem programa ou está começando com IA, conhece o Claude Code de nome e nunca viu o Chio |
| Formato | `tiktok-mascote`, 1080x1920 |
| Duração-alvo | 60 s |
| Tensão | "Tem uma coisa que eu paro pra pedir" abre aos 8 s e só fecha aos 46 s, com "posso?" |
| Analogia | Guilda de RPG: você traz a missão, o líder monta o grupo |
| Tipo de conteúdo | Compartilhável (apresentação de personagem), sem depender de busca |
| Chamada | "Qual missão você me daria primeiro?" nos comentários |

## Mapa de fontes para a Lupa

Nada aqui está confirmado. A coluna da direita diz onde procurar, no repositório do Chio (`D:/VibeCode/Chio`).

| # | Afirmação que o vídeo usa | Onde a fonte primária deve estar |
|---|---|---|
| 1 | O Chio lidera 84 especialistas | `personagens/equipe.json` |
| 2 | Cada projeto vira um prédio da cidade | `frontend/src/map/City3D.tsx`, `frontend/src/map/city3d/scene.ts` |
| 3 | Cristal verde marca trabalho sem commit | `frontend/src/map/city3d/Buildings.tsx` |
| 4 | O motor é o Claude Code, num terminal de verdade, com login e permissões do usuário | `backend/terminal/sessions.mjs`, `pty.mjs`, `ambiente.mjs` |
| 5 | Você traz a missão e ele monta o grupo | `frontend/src/data/equipe.ts` (convocação) |
| 6 | Bugi caça bug, Pena escreve roteiro, Tatu cuida da segurança | `personagens/equipe.json` |
| 7 | Cada membro é uma skill (na tela: Capi = `/chio-planejamento`) | `.claude/skills/chio-*/SKILL.md` |
| 8 | Dá para pedir digitando ou falando, com a voz configurada, e ele responde em voz alta | `docs/conversa-por-voz.md`, `frontend/src/voz/` |
| 9 | Antes de um passo sensível, ele para e pergunta | `frontend/src/team/exec/missao.ts`, `MissaoItem.tsx` |
| 10 | Este vídeo foi missão da equipe, seis membros, um de cada vez | execução da missão t21c32 e `producao.md` |

## Fica de fora

- "Ei, Chio", mini-Chio e comando `chio`: dependem de configuração ou só existem no Windows.
- "Tudo local", "offline" ou "nada sai do seu PC": não prometer.
- "Nunca apaga nada" ou "sempre pergunta": a pausa nas missões é uma instrução ao modelo, não uma trava técnica.
- Convite para baixar ou instalar.

## Riscos para o Matheus decidir

1. **Projeto privado.** O repositório do Chio se declara privado, com todos os direitos reservados. O vídeo mostra o app e não promete download, mas a pergunta "onde baixo?" vai aparecer nos comentários.
2. **Voz fora da versão 0.6.0.** A conversa por voz entrou no código depois da tag `v0.6.0`. Quem instalou a 0.6.0 não tem o recurso.
3. **Número que muda.** "84" vale em 2026-12-13. Um membro novo na equipe desatualiza a fala e o mural.
4. **Fala sobre a própria missão.** "Seis membros, um de cada vez" só é verdade depois que Pena e Lupa concluírem. Antes disso, o vídeo não deve ser publicado.
5. **Vídeo feito antes da pauta.** A missão pediu nesta ordem. Mudança de tema, ângulo ou fala exige nova narração e novo render.
