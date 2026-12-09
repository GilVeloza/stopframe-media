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
| ElevenLabs | Voz do Tomás: «Lucas», pt-BR, modelo eleven_v3, cerca de 700 caracteres por reel | a tua conta ElevenLabs (o teu Claude ensina-te a criar a chave) |
| Biblioteca de Anúncios da Meta | Prova de que o anúncio está no ar e desde quando | grátis |
| GetHookd | De onde vêm os anúncios que analisamos (folha em `reels/gethookd/anuncios.csv`) | conta do Gil |

O Tomás é desenhado em código (`reels/lib/tomas-rig.mjs`), por isso não há avatar pago.

## Como começar

1. Abre a app Claude no Mac e vai à secção **Code**.
2. Escolhe **Local** e uma pasta qualquer, por exemplo Documentos.
3. Cola o prompt abaixo e carrega em Enter.

O Claude instala tudo, liga-se ao GitHub, descarrega o projeto e faz um teste.

O que te pode pedir:

- aceitar autorizações;
- autorizar o GitHub no browser com um código;
- criar a tua chave ElevenLabs, com ajuda dele;
- correr um comando no Terminal, só se o Mac pedir a palavra-passe.

## Prompt para colar no Claude

```text
Olá Claude. Sou a Joana e vou fazer reels para a Stopframe Media, a agência de anúncios com IA do Gil. Faz tu tudo: eu só aceito as autorizações que pedires. Fala comigo em português de Portugal e de forma simples, porque não sou programadora. Nunca me peças para escrever palavras-passe, chaves ou dados de cartão no chat, e nunca mostres uma chave. Só me interrompas quando não houver outra forma, e não digas que um passo está feito sem o teres verificado.

Faz isto por ordem:

1. FERRAMENTAS. Este Mac pode já ter algumas: verifica antes de instalar e não mexas no que já funciona. Precisas de Homebrew, git, GitHub CLI (gh), Node.js 22 ou superior e Python 3. Instala o que faltar com o Homebrew (brew install git gh node python). Se o Homebrew não existir, vai pedir a palavra-passe do Mac: dá-me o comando exato para eu colar no Terminal e espera que eu diga que terminou. Confirma também que há pelo menos 5 GB livres no disco.

2. GITHUB. O projeto está no repositório privado GilVeloza/stopframe-media.
- Vê se o gh já tem sessão iniciada (gh auth status). Se não tiver, corre em segundo plano "gh auth login --hostname github.com --git-protocol https --web", mostra-me o código de 8 caracteres, abre https://github.com/login/device no browser e diz-me para colar o código e clicar em autorizar. Se eu não tiver conta no GitHub, diz-me para criar uma grátis em https://github.com/signup e espera.
- Aceita tu o convite do Gil: procura-o com "gh api user/repository_invitations" e aceita com "gh api -X PATCH user/repository_invitations/<id>". Se ainda não houver convite, diz-me o meu nome de utilizador do GitHub (gh api user --jq .login) para eu o mandar ao Gil, e espera até eu dizer que ele me convidou.
- Clona o repositório para a pasta Documentos: gh repo clone GilVeloza/stopframe-media ~/Documents/stopframe-media (cerca de 350 MB).

3. LER. Lê, por esta ordem: CLAUDE.md, PARA-A-JOANA.md, reels/COMO-FAZER-UM-REEL.md e reels/gethookd/PLANO.md. A partir daqui segues as regras do CLAUDE.md em tudo.

4. FERRAMENTAS DOS REELS. Segue a secção «Ferramentas» de reels/COMO-FAZER-UM-REEL.md: cd reels && npm install, source env.sh, sh hf doctor, sh hf browser ensure e sh hf models install parakeet.

5. TESTE (não gasta créditos). Em reels/tomas-hook/reel-plano corre:
- LOOK=luz node build.mjs
- sh ../../hf check --json
- sh ../../hf render --crf 12 -o out/teste.mp4
Compara out/teste.mp4 com out/stopframe-tomas-br-luz.mp4 com o filtro ssim do ffmpeg (tem de dar perto de 1,0) e abre os dois vídeos para eu ver.

6. CHAVE DA ELEVENLABS (a voz do Tomás). Uso a minha própria conta ElevenLabs, nunca a do Gil. Ensina-me passo a passo, um passo de cada vez:
- Antes de me explicar, abre https://elevenlabs.io/pricing e https://elevenlabs.io/pricing/api e confirma os preços de hoje. Explica-me em 3 linhas: quantos créditos tem o plano Free, quanto gasta mais ou menos um reel (cerca de 700 caracteres de texto) e se o plano Free permite uso comercial (os reels são para uma empresa). A escolha do plano é minha; nunca escolhas nem pagues nada por mim.
- Se eu ainda não tiver conta, diz-me para a criar em https://elevenlabs.io. Talvez já tenha uma, da transcrição dos meus reels: nesse caso uso essa.
- Diz-me para abrir https://elevenlabs.io/app/settings/api-keys, clicar em «Create API Key», dar-lhe o nome Stopframe e ligar a permissão «Text to Speech» (e «Voices: Read», se aparecer). Depois copio a chave.
- Abre-me a janela descrita no CLAUDE.md para eu colar a chave. Ela fica guardada no Porta-chaves do Mac e nunca aparece no chat.
- Testa com uma frase curta na voz do Tomás (Lucas, id 7lu3ze7orhWaNeSPowWx, modelo eleven_v3, pt-BR), que gasta só uns 30 créditos, e põe-me a ouvir. Se der erro por causa do plano ou da voz, explica-me o que diz o erro e o que posso fazer, sem mudar nada por mim.

7. FIM. Numa mensagem curta, diz-me o que ficou instalado, se o teste do vídeo e o da voz passaram, e como peço um reel novo (por exemplo: «faz o reel 1 do plano»). Diz-me também que, para os próximos reels, abro o Claude na secção Code com a pasta Documentos/stopframe-media.
```

## Onde estão os anúncios originais

Os 30 anúncios GetHookd estão na NAS do Gil, em `personal_folder/Anuncios GetHookd`, e ocupam 0,8 GB. Não estão no Git. Pede ao Gil o anúncio de que precisas, ou o pacote completo.
