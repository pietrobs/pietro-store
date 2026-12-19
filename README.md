# Pietro Store

Loja estática (GitHub Pages) com os APKs dos meus apps Android, num visual inspirado na Play Store.

Site: https://pietrobs.github.io/pietro-store/

## Estrutura

```
index.html            vitrine (destaques, categorias, busca, grade de apps)
app.html?id=<id>      página do app (Instalar, capturas, novidades, versões)
apps/apps.json        catálogo: a única coisa a editar para publicar
apps/<id>/            arquivos de cada app: icon.png, *.apk, screenshots/
assets/               CSS, JS e logo da loja
```

## Publicar um app

1. Crie `apps/<id>/` com `icon.png` (512×512), o APK e, se quiser, `screenshots/1.png`…
2. Adicione uma entrada em `apps/apps.json`:

```json
{
  "id": "mundo-do-dudu",
  "name": "O Mundo do Dudu",
  "category": "Educação",
  "icon": "apps/mundo-do-dudu/icon.png",
  "shortDescription": "Um mundo 3D fofinho para explorar com toques.",
  "description": "Texto longo, pode ter\nquebras de linha.",
  "version": "1.0.0",
  "versionCode": 1,
  "packageName": "com.mundododudu",
  "updated": "2026-12-19",
  "minAndroid": "8.0",
  "apk": "apps/mundo-do-dudu/mundo-do-dudu-1.0.0.apk",
  "sha256": "opcional",
  "screenshots": ["apps/mundo-do-dudu/screenshots/1.png"],
  "whatsNew": "O que mudou nesta versão.",
  "tags": ["Offline", "Infantil"],
  "featured": true,
  "color": "#3b82f6",
  "versions": [
    { "version": "0.9.0", "date": "2026-11-07", "apk": "apps/mundo-do-dudu/mundo-do-dudu-0.9.0.apk", "notes": "Primeira versão." }
  ]
}
```

Só `id`, `name`, `icon` e `apk` são obrigatórios. `featured` coloca o app no carrossel de destaques
(`banner` aceita uma imagem 16:9; sem ela usa `color`). `hidden: true` esconde o app. O tamanho
é lido do servidor quando `size` não é informado.

3. `git add . && git commit -m "Publica <app> <versão>" && git push`. O Pages atualiza em ~1 min.

## Limites do GitHub

- Arquivo acima de 100 MB não entra no Git. Para APKs grandes, anexe o APK a uma
  **Release** do repositório e use a URL do anexo no campo `apk`.
- O repositório e o site do Pages ficam públicos: não publique APKs com chaves ou dados privados.
