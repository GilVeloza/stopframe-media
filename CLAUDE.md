# Stopframe Media: instruções para o Claude

Este é o projeto da Stopframe Media, a agência de anúncios com IA do Gil:

- o site (Astro) está na raiz;
- os reels do Tomás estão em `reels/`.

Fala sempre na língua de quem te escreve: com a Joana, português de Portugal e simples, porque ela não é programadora; com o Gil, espanhol.

## O que ler antes de trabalhar

- `PARA-A-JOANA.md`: os programas e os vídeos de exemplo.
- `reels/COMO-FAZER-UM-REEL.md`: o formato, as regras e o passo a passo de um reel.
- `reels/gethookd/PLANO.md`: a ordem dos próximos anúncios, o ângulo de cada reel e o guião do reel 1.
- O exemplo completo: `reels/tomas-hook/` (`guiao.json`, `reel-plano/build.mjs`, `reel-plano/out/stopframe-tomas-br-luz.mp4`).

## Regras que nunca se quebram

- O anúncio de outra marca **nunca** se apresenta como nosso. Quando passa em ecrã inteiro, não leva nenhum rótulo por cima.
- Zero clientes, testemunhos ou números inventados. Os dias no ar vêm da Biblioteca de Anúncios da Meta ou de `reels/gethookd/anuncios.csv`.
- Nos anúncios de saúde fala-se da técnica: gancho, formato, prova. Nunca se repetem promessas de saúde.
- O Tomás fala **português do Brasil**, com a voz ElevenLabs «Lucas» (`7lu3ze7orhWaNeSPowWx`). É desenhado em código; não uses avatares pagos.
- Texto no ecrã nunca é preto. Som a −14 LUFS. Antes de entregar, revê os fotogramas-chave em grande.
- **A voz gasta créditos.** Mostra primeiro o guião em texto e espera por um OK antes de gerar a voz.
- Não uses ferramentas pagas (além da voz ElevenLabs) nem publiques nas redes sem o Gil dizer que sim.
- **Chaves e palavras-passe:**
  - nunca no chat, em ficheiros, em commits ou em logs;
  - nunca mostres o valor de uma chave.
- **Git:**
  - Só o Gil faz push para `main` (ou o Claude dele, quando ele pede). A Joana trabalha em ramos.
  - O trabalho de um reel vai num ramo `reel/<nome>`, com o guião, o build e os assets pequenos.
  - Os vídeos finais ficam em `out/` e não vão para o Git.

## Chave da ElevenLabs

Cada pessoa usa a **sua própria** conta e chave ElevenLabs. A Joana usa a dela e nunca a do Gil.

A chave fica guardada só no Porta-chaves do Mac. Na primeira vez, pede à pessoa para a colar numa janela:

```bash
K=$(osascript -e 'text returned of (display dialog "Cola aqui a chave da ElevenLabs" default answer "" with hidden answer buttons {"OK"} default button "OK")') && security add-generic-password -U -a stopframe -s elevenlabs_api_key_stopframe -w "$K"; unset K
```

Depois gera a voz com:

```bash
EL_KEYCHAIN=elevenlabs_api_key_stopframe python3 scripts/gerar-voz.py
```

No Mac do Gil, a chave já existe noutro serviço e não precisa desta variável.

## Ferramentas

Instalam-se uma vez:

```bash
cd reels && npm install && cd ..
source reels/env.sh
```

Esses dois comandos instalam o HyperFrames 0.8.188 fixado e põem o ffmpeg no PATH. O `source reels/env.sh` repete-se em cada terminal novo.

Os comandos do HyperFrames são `sh reels/hf …`, ou `sh ../../hf …` a partir da pasta de um reel.
