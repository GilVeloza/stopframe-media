# Como fazer um reel «Tomás explica o anúncio» (estilo luz)

Receita técnica para o Claude. O exemplo de referência é `tomas-hook/` (anúncio da Penrose Skin):

- `tomas-hook/reel-plano/out/stopframe-tomas-br-luz.mp4`: master, 44,7 s, 1080×1920, 55 MB.
- `tomas-hook/reel-plano/out/stopframe-tomas-br-luz-movil.mp4`: cópia leve para telemóvel, 26 MB.

## O formato (não mudar sem o Gil dizer)

1. **0–4,6 s:** o anúncio de outra marca que está a funcionar passa em ecrã inteiro, com o som original. Nada por cima: nada de «Não é nosso», «NO AR HÁ X DIAS» ou «Feito com IA».
2. **O anúncio encolhe** para o ecrã do telemóvel que o Tomás segura à altura do peito. A partir daí o telemóvel mostra aquilo de que ele fala.
3. **O Tomás explica o gancho:**
   - porque é que o anúncio prende nos primeiros segundos;
   - o formato e as curiosidades;
   - a prova: o anúncio na Biblioteca de Anúncios da Meta, com a data de início;
   - a lição.
4. **«FEITO POR NÓS»:** três clipes nossos, feitos com IA, de marcas inventadas.
5. **Fecho:** «Quer um anúncio assim pra sua marca? Link na bio.» Mostra o site a deslizar dentro do telemóvel, a bolha «LINK NA BIO» e «Stopframe Media». Nunca mostrar um URL: o domínio ainda não está comprado.

## Regras

- O Tomás fala **português do Brasil**, com a voz ElevenLabs «Lucas», id `7lu3ze7orhWaNeSPowWx`, modelo `eleven_v3`. Os textos de apoio do projeto são em pt-PT.
- **Nunca apresentar o anúncio de outra marca como nosso.** Dizemos a marca e falamos da técnica.
- **Nada inventado:** sem clientes, testemunhos ou números falsos.
  - Os dias no ar vêm da Biblioteca de Anúncios: a data de início, ou a folha `gethookd/anuncios.csv`.
  - Anúncios de saúde e suplementos: **não repetir promessas de saúde como se fossem verdade.** Falar só da técnica (gancho, formato, oferta, prova social).
- **O Tomás é desenhado em código e é grátis.** Não usar Higgsfield, HeyGen nem outros avatares pagos. A única coisa paga é a voz ElevenLabs, que custa cerca de 700 caracteres por reel.
- **Texto no ecrã nunca é preto.** Se não houver outra cor, usar branco.
- **Som:** mistura final a −14 LUFS, pico abaixo de −1 dBTP.
- **Antes de entregar:** ver fotogramas-chave a 420 px de largura ou mais (gancho, cada cartão, CTA).
- **Duração:** entre 40 e 60 s. Frases curtas, uma ideia por bloco.

## Ferramentas

Instalam-se uma vez, a partir da raiz do repositório:

```bash
cd reels && npm install && cd ..      # HyperFrames 0.8.188 + ffmpeg/ffprobe estáticos
source reels/env.sh                   # ffmpeg/ffprobe no PATH (repetir em cada terminal novo)
sh reels/hf doctor                    # confirma Chrome, ffmpeg, memória
sh reels/hf browser ensure            # descarrega o Chrome que o HyperFrames usa para renderizar
sh reels/hf models install parakeet   # transcrição local, grátis (para transcrever o anúncio original)
```

Precisas de Node.js 22 ou mais recente e de Python 3. Os scripts Python só usam a biblioteca padrão.

A voz precisa da chave ElevenLabs numa variável de ambiente. Ela nunca vai para o repositório, nem para logs ou mensagens.

```bash
export ELEVENLABS_API_KEY=…   # a chave da tua conta; no Mac, melhor no Porta-chaves (ver CLAUDE.md)
```

## Passo a passo para um reel novo

Usa `NOME` para a pasta do reel, por exemplo `reels/gh-01-nuclever`.

### 1. Copiar o exemplo

Copia sem os renders:

```bash
mkdir -p reels/NOME && rsync -a --exclude out --exclude voz --exclude 'teste*' --exclude animacoes --exclude versao-ptpt --exclude fonte --exclude trabalho reels/tomas-hook/ reels/NOME/
```

O `build.mjs` importa `../../lib/…`, por isso a pasta do reel tem de ficar em `reels/<pasta>/reel-plano/`.

### 2. Preparar o anúncio-fonte

Põe o vídeo original em `reels/NOME/fonte/`.

Transcreve-o:

```bash
sh reels/hf transcribe reels/NOME/fonte/x.mp4 --json -d reels/NOME/trabalho
```

Depois escolhe:

- os primeiros 4–5 s mais fortes;
- os trechos que o Tomás vai mostrar enquanto fala.

Corta-os em 1080×1920. Os nomes no `build.mjs` são `ad-a.mp4` a `ad-d.mp4`, mais o áudio do gancho em `penrose-audio.wav`. Muda os nomes ou os ficheiros:

```bash
ffmpeg -ss 0 -i fonte/x.mp4 -t 4.6 -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -an -c:v libx264 -crf 16 -pix_fmt yuv420p reel-plano/assets/ad-a.mp4
ffmpeg -ss 0 -i fonte/x.mp4 -t 4.7 -vn -ac 2 -ar 48000 reel-plano/assets/penrose-audio.wav
```

### 3. Prova

Abre a Biblioteca de Anúncios da Meta (facebook.com/ads/library) e procura o anúncio. Tira uma captura da ficha, com a marca, «Started running on…» e o ID.

Grava-a em `reel-plano/assets/ad-library.jpg`. Grava em `ad-library-zoom.jpg` a versão recortada à volta da data.

O link do anúncio está na coluna «Ad Library» da folha.

### 4. Guião

Escreve o guião em `reels/NOME/guiao.json`, em pt-BR. Usa um bloco por ideia. Os ids que o `build.mjs` espera são `gancho`, `formato`, `prova`, `licao`, `nos` e `cta`.

As etiquetas de emoção do v3 ajudam: `[excited]`, `[curious]`, `[impressed]`. Escreve os números por extenso, por exemplo «quarenta e oito dias».

### 5. Voz

```bash
cd reels/NOME
python3 scripts/gerar-voz.py            # um pedido por bloco → voz/<id>.mp3 + .json
python3 scripts/gerar-voz.py juntar     # → assets/voz.wav + assets/voz.json
python3 scripts/encurtar-pausas.py      # aperta pausas > 0,45 s (guarda voz-longa.*)
```

Se um bloco sair mal, repete só esse: `python3 scripts/gerar-voz.py licao`. Depois corre `juntar` e `encurtar-pausas` outra vez.

### 6. Montagem

```bash
cd reels/NOME/reel-plano
LOOK=luz node build.mjs                 # escreve index.html (LOOK=plano = versão sem luz)
sh ../../hf check --json                # corrigir todos os erros
sh ../../hf snapshot --at 1,6,12,20,30,40 --no-end --describe false -o ../trabalho/snap
```

O `build.mjs` liga os gestos e os cartões às palavras do guião, com `W("bloco", "palavra")`. Se mudas o texto, ajusta essas palavras. Se faltar uma palavra, o build diz qual é.

Os cartões que o telemóvel mostra estão em `CARD`:

- o anúncio;
- a prova;
- os clipes «FEITO POR NÓS» (`bakery.mp4`, `bruma-sip.mp4`, `film-drift.mp4`);
- o site (`site-topo.jpg`).

O desenho do Tomás e o estilo luz estão em `reels/lib/tomas-rig.mjs`. O lip sync está em `reels/lib/lipsync.mjs`. Não mudes estes ficheiros sem necessidade: todos os reels os usam.

### 7. Render e entrega

```bash
sh ../../hf render --crf 12 -o out/NOME.mp4
ffmpeg -nostats -i out/NOME.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12   # quer -14 LUFS, pico < -1
```

Se o volume não estiver certo, normaliza com `loudnorm` (I=-14, TP=-1.5) em duas passagens e copia o vídeo.

Cópia leve, abaixo de 30 MB, para enviar por telemóvel:

```bash
ffmpeg -y -i out/NOME.mp4 -c:v libx264 -preset slow -b:v 4700k -pass 1 -an -f null /dev/null
ffmpeg -y -i out/NOME.mp4 -c:v libx264 -preset slow -b:v 4700k -maxrate 9000k -bufsize 12000k -pass 2 -profile:v high -pix_fmt yuv420p -movflags +faststart -c:a copy out/NOME-movil.mp4
```

Antes de dizer que está pronto, revê os fotogramas-chave em grande e ouve com `ffmpeg ebur128`.

## Próximos anúncios

`gethookd/PLANO.md` tem a ordem sugerida dos anúncios GetHookd e o ângulo de cada reel.

Os vídeos originais estão na NAS do Gil, em `personal_folder/Anuncios GetHookd`, e não entram no Git porque ocupam 0,8 GB. A folha está em `gethookd/anuncios.csv`.
