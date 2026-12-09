# Para a Joana: fazer os reels do Tomás a partir do Claude

Este repositório tem o site da Stopframe Media e tudo o que usamos para fazer os reels «Tomás explica o anúncio». O site está na raiz (Astro) e os reels estão em `reels/`.

## Vídeo de exemplo (estilo luz, 44,7 s)

- Completo, para publicar: `reels/tomas-hook/reel-plano/out/stopframe-tomas-br-luz.mp4` (1080×1920, 55 MB)
- Versão leve para telemóvel: `reels/tomas-hook/reel-plano/out/stopframe-tomas-br-luz-movil.mp4` (26 MB)
- Mesmo reel sem luz («plano»): `reels/tomas-hook/reel-plano/out/stopframe-tomas-br.mp4`

## Programas que usamos

| Programa | Para quê | Custo |
|---|---|---|
| Claude (app de computador, separador Code, ou Claude Code na nuvem) | Faz tudo: guião, montagem, render, revisão | a tua subscrição |
| GitHub | Onde está este repositório | grátis |
| Node.js 22+ | Corre o HyperFrames e o `build.mjs` | grátis |
| Python 3 | Scripts de voz (`gerar-voz.py`, `encurtar-pausas.py`) | grátis |
| HyperFrames 0.8.188 | Transforma HTML em vídeo; versão fixada em `reels/package.json` | grátis |
| FFmpeg / FFprobe | Cortes, som, cópia leve; vêm com `npm install` em `reels/` | grátis |
| Chrome headless | O HyperFrames usa-o para renderizar (`sh reels/hf browser ensure`) | grátis |
| Parakeet | Transcrição local dos anúncios originais (`sh reels/hf models install parakeet`) | grátis |
| ElevenLabs | Voz do Tomás: «Lucas», pt-BR, modelo eleven_v3, cerca de 700 caracteres por reel | pago; pede a chave ao Gil |
| Biblioteca de Anúncios da Meta | Prova de que o anúncio está no ar e desde quando | grátis |
| GetHookd | De onde vêm os anúncios que analisamos (folha em `reels/gethookd/anuncios.csv`) | conta do Gil |

O Tomás é desenhado em código (`reels/lib/tomas-rig.mjs`), por isso não há avatar pago.

## Como começar

1. Instala a app Claude no computador e abre o separador **Code**. Também podes usar o Claude Code na nuvem (claude.ai/code) ligado a este repositório.
2. Abre este repositório no Claude:
   - no computador, clona-o com `git clone https://github.com/GilVeloza/stopframe-media.git` e escolhe essa pasta;
   - na nuvem, escolhe o repositório.
3. Na nuvem, configura o ambiente com:
   - **acesso à rede completo**, para o Chrome, o npm e a ElevenLabs;
   - a variável `ELEVENLABS_API_KEY` com a chave que o Gil te der.
4. Cola o prompt abaixo.

## Prompt para colar no Claude

```text
Olá Claude. Vamos fazer reels para a Stopframe Media, a nossa agência de anúncios com IA. Fala comigo em português de Portugal.

Antes de tudo, lê estes ficheiros deste repositório:
- PARA-A-JOANA.md (programas e exemplos)
- reels/COMO-FAZER-UM-REEL.md (formato, regras e passo a passo)
- reels/gethookd/PLANO.md (ordem dos próximos anúncios e ângulo de cada reel)
- reels/tomas-hook/guiao.json e reels/tomas-hook/reel-plano/build.mjs (o reel de exemplo)

1) Preparação (uma vez): instala o que faltar seguindo «Ferramentas» em COMO-FAZER-UM-REEL.md (cd reels && npm install, source reels/env.sh, hf doctor, hf browser ensure, hf models install parakeet). Confirma que existe a variável ELEVENLABS_API_KEY sem nunca mostrar o valor. Se faltar Node 22 ou Python 3, diz-me como instalar.

2) Teste: refaz o reel de exemplo sem gastar voz (o áudio já está em reels/tomas-hook/assets): cd reels/tomas-hook/reel-plano && LOOK=luz node build.mjs && sh ../../hf check --json && sh ../../hf render --crf 12 -o out/teste.mp4. Compara com out/stopframe-tomas-br-luz.mp4 e diz-me se ficou igual.

3) Reel novo: quando eu disser «faz o reel do anúncio N», segue o passo a passo para o anúncio N do PLANO.md. Mostra-me primeiro o guião em pt-BR (só texto) e espera pelo meu OK antes de gerar a voz, porque a voz gasta créditos. Depois monta, revê os fotogramas-chave em grande, mede o som (-14 LUFS) e entrega o master e a cópia leve.

Regras que nunca quebras: o anúncio de outra marca nunca é apresentado como nosso; nada de rótulos por cima do anúncio quando ele passa em ecrã inteiro; zero números, clientes ou testemunhos inventados; nos anúncios de saúde falamos da técnica e não repetimos promessas de saúde; o Tomás fala pt-BR com a voz Lucas; texto no ecrã nunca preto; nada de ferramentas pagas além da ElevenLabs sem eu e o Gil dizermos que sim; nunca escrevas chaves em ficheiros nem em mensagens; não publiques nada nas redes. Se estiveres na nuvem, no fim faz commit dos vídeos num ramo novo «reel/<nome>» para eu os descarregar do GitHub.
```

## Onde estão os anúncios originais

Os 30 anúncios GetHookd estão na NAS do Gil, em `personal_folder/Anuncios GetHookd`, e ocupam 0,8 GB. Não estão no Git. Pede ao Gil o anúncio de que precisas, ou o pacote completo.
