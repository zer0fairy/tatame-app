# Meu Jiu-Jitsu — PRD v1.1 (fluxo de alto nível)

![Fluxograma](fluxograma.webp)

## Entrada
1. **Entrar ou criar conta**: uma conta, com papéis alternáveis.
2. **Onboarding do atleta**: faixa atual, graus e data da última graduação.
3. **Papéis**: Aluno/competidor (tela Hoje, o hub de ações) ⇄ Professor/academia (papel opcional, painel institucional).

## MVP: ciclo principal do atleta
- **M1 · Diário de treino**: aula, open mat ou treino livre → áudio ou manual (a IA estrutura o áudio, opcional) → revisão do aluno (corrigir e aprovar antes de salvar) → treino confirmado.
- **M2 · Mapa de técnicas**: posições, saídas e finalizações; observações confirmadas e game plan.
- **M3 · Rumo à próxima faixa**: frequência pessoal e tempo de faixa; requisitos e progresso, sem promoção automática; meta semanal e lembretes.
- No MVP, a frequência vem só do diário.

## M7 · Área do professor (fases 2 e 5)
- **Fase 2, presença**: vincular aluno à academia (convite ou código, o professor aprova) → abrir aula e gerar QR → o aluno lê o QR no app dele (sem sinal, salva e sincroniza depois) → presença verificada. A graduação é decisão do professor.
- O QR confirma a sessão do diário do mesmo dia, sem duplicar.
- **Fase 5, gestão**: mensalidades e avisos via WhatsApp, somente dados institucionais.

## Expansões (fases 3 e 4)
- **M4 · Campeonatos (F3)**: calendário, categoria e checklist; peso opcional e privado; revisão técnica com o mapa (M2).
- **M5 · Corpo em dia (F3)**: dores e lesões em área privada; pausar lembretes na recuperação (não altera o tempo de faixa); hidratação, mobilidade e descanso.
- **M6 · Kimono e equipamento (F4)**: itens usados, limpos ou lavando; reposição e preparo da mochila; o item usado vem do diário (M1). Equipamento pronto alimenta o checklist do evento (M4).

## Regras centrais
- **Privacidade**: diário, mapa, peso e lesões ficam privados. A academia vê somente informações operacionais autorizadas.
- **Contagem**: cada treino conta uma vez. O QR confirma a sessão do diário do mesmo dia em vez de criar outra.
