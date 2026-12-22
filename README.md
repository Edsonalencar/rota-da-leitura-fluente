# Rota da Leitura Fluente

Página de vendas estática. Não precisa de instalação nem de build.

## Antes de publicar: troque as imagens provisórias

Substitua os arquivos em `assets/img`, mantendo os mesmos nomes:

| Arquivo | Imagem |
| --- | --- |
| `capa.png` | Capa oficial quadrada, com o Lino |
| `previa-silabas.png` | Página com cartelas de sílabas |
| `previa-textos.png` | Página com texto curto e perguntas |
| `previa-jogos.png` | Página com jogo de leitura |

As prévias aparecem inteiras, sem corte e sem deformação, em qualquer proporção. Para a página carregar rápido, use imagens de até 300 KB, com cerca de 1080 px de largura.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie todo o conteúdo desta pasta para a raiz do repositório, incluindo o arquivo `.nojekyll`.
3. Abra Settings, depois Pages.
4. Em Source, escolha Deploy from a branch. Em Branch, escolha `main` e a pasta `/ (root)`. Salve.
5. Aguarde alguns minutos e abra o endereço que aparece na mesma tela.

Todos os caminhos são relativos, então a página funciona em `usuario.github.io/repositorio` e também em domínio próprio.

## Onde mudar cada coisa

- Textos: `index.html`
- Cores, tamanhos e animações: `assets/css/estilo.css`
- Repasse de UTMs e efeitos de rolagem: `assets/js/pagina.js`
- Link de compra: procure `pay.kiwify.com.br` em `index.html`

## Imagem ao compartilhar o link

Depois de saber o endereço final, inclua no `<head>` de `index.html`:

```html
<meta property="og:image" content="https://SEU-ENDERECO/assets/img/capa.png">
```
