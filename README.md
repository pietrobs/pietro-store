# Pietro Store · Pietro Labs

Loja estática (GitHub Pages) com os apps Android independentes da **Pietro Labs**, distribuídos como APK
fora da Google Play. A experiência segue a organização de uma loja de apps (destaques, categorias, busca,
página de detalhes) com a identidade do Brand Kit v1 da Pietro Labs.

Site: https://pietrobs.github.io/pietro-store/

## Estrutura

```
index.html              vitrine: destaques, todos os apps, categorias, busca (?q=) e filtro (?cat=)
app.html?id=<id>        página do app: download, capturas, changelog, permissões, SHA-256, privacidade
404.html                página não encontrada
apps/apps.json          catálogo: a única coisa a editar para publicar
apps/<id>/              arquivos de cada app: icon, APK, screenshots/
assets/brand/           SVGs oficiais do Brand Kit v1 (não editar)
assets/icons/           favicon, ícones do manifesto e imagem social (gerados por tools/brand.py)
assets/css/style.css    estilos (tokens da marca no :root)
assets/js/store.js      componentes e páginas (cabeçalho, menu, cards, detalhe, SEO)
tools/brand.py          gera os PNGs da marca a partir dos SVGs do kit
tools/sitemap.py        gera sitemap.xml a partir do catálogo
```

## Publicar um app

1. Crie `apps/<id>/` com o ícone (PNG 512×512 ou SVG), o APK e, se quiser, `screenshots/1.webp`…
2. Adicione uma entrada em `apps/apps.json`:

```json
{
  "id": "meu-app",
  "name": "Meu App",
  "category": "Produtividade",
  "icon": "apps/meu-app/icon.png",
  "color": "#3949ab",
  "featured": true,
  "banner": "apps/meu-app/screenshots/1.webp",
  "shortDescription": "Uma frase que aparece no card.",
  "description": "Texto completo, pode ter\nquebras de linha.",
  "whatsNew": "O que mudou nesta versão.",
  "tags": ["Offline"],
  "version": "1.0",
  "versionCode": 1,
  "packageName": "com.exemplo.meuapp",
  "updated": "2026-12-19",
  "minAndroid": "8.0",
  "ageRating": "Livre",
  "apk": "apps/meu-app/meu-app-1.0.apk",
  "sha256": "…",
  "permissions": ["INTERNET"],
  "privacyPolicy": "https://…",
  "screenshots": ["apps/meu-app/screenshots/1.webp"],
  "versions": [
    { "version": "0.9", "date": "2026-11-07", "apk": "apps/meu-app/meu-app-0.9.apk", "notes": "Primeira versão." }
  ]
}
```

Só `id`, `name`, `icon` e `apk` são obrigatórios; o resto aparece quando existe.

- `featured` coloca o app em "Em destaque"; `banner` é a imagem do card (16:9). Sem banner, o card usa `color` com o ícone.
- `updated` é a data de publicação da versão atual. `versions` lista versões anteriores com link de download.
- `permissions` deve vir **do próprio APK**, sem o prefixo `android.permission.`:
  `aapt2 dump permissions app.apk`. Lista vazia (`[]`) = "Nenhuma permissão especial". Sem o campo, a seção não aparece.
- `sha256`: `certutil -hashfile app.apk SHA256` (Windows) ou `sha256sum app.apk`.
- `privacyPolicy` só aparece se existir. `hidden: true` esconde o app.
- O tamanho do APK é lido do servidor quando `size` não é informado.

3. Rode `python -I tools/sitemap.py` e publique:
   `git add . && git commit -m "Publica <app> <versão>" && git push`. O Pages atualiza em cerca de 1 minuto.

## Marca

Os SVGs em `assets/brand/` são o Brand Kit v1 e não devem ser redesenhados. No site, o logotipo é o
símbolo oficial ao lado de "Pietro **Labs**" em Inter, a mesma composição do lockup horizontal (o SVG
com texto não carrega a fonte Inter quando usado como `<img>`).

Para regenerar os PNGs: `INTER_TTF=/caminho/Inter.ttf python -I tools/brand.py` (Pillow + PyMuPDF; a Inter,
licença OFL, não fica no repositório).

## Limitações conhecidas

- As páginas são montadas no navegador a partir do `apps.json`. Buscadores que executam JavaScript
  (Google) leem título, descrição e dados estruturados; prévias de link em redes sociais mostram a
  imagem e o título gerais da loja, não os de cada app.
- Arquivos acima de 100 MB não entram no Git: anexe o APK a uma Release do repositório e use a URL do anexo em `apk`.
- O Folio não tem capturas de tela: o app bloqueia capturas (inclusive por `adb`).
- Nenhum app tem política de privacidade publicada ainda; a seção "Privacidade" mostra só o que vem das permissões do APK.
- A fonte Inter vem do Google Fonts; sem conexão com ele, o site usa a fonte do sistema.
