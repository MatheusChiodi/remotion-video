# Regras do projeto

## Personagem principal: Chio
Todo vídeo criado neste projeto deve ter o **Chio** como personagem principal.
- Referência: `personagem/Chio.html` (turnaround, ângulos, em cena 16:9, vertical 9:16, expressões, gestos).
- O Chio atua na cena: anda pelo cenário, interage com objetos e elementos, fala (lip-sync com a narração) e explica/aponta o conteúdo.
- Planeje cada cena em torno dele: posição, caminhada, gesto, expressão e fala.
- Código: `src/Chio/Chio.tsx` (`<Chio>` + `poseAt`), sprites em `src/Chio/sprites.ts` gerados por `python scripts/extract_chio.py`. Conferir poses na composição `ChioSheet`. Exemplo: `src/TiktokMChiodi/SkillsClaudeCode/`.
- Áudio: mesma pipeline dos outros vídeos (`npm run voice -- <slug>` com voz clonada, `scripts/audio_envelope.py`, `npm run score -- <slug>`).
