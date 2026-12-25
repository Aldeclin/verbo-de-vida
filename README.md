# Site Verbo de Vida

Site estático: não precisa de banco de dados nem de instalação.

    index.html                      página principal
    sobre.html                      página Sobre
    politica-de-privacidade.html    página de privacidade
    products.json                   todos os produtos
    assets/                         estilo, código, logo e imagens

## 1. Publicar na Hostinger

1. Entre no hPanel e abra **Sites > Gerenciar > Gerenciador de Arquivos**.
2. Abra a pasta **public_html**. Se houver um `default.php` ou `index.html` antigo, apague ou renomeie.
3. Envie o arquivo `verbo-de-vida.zip`, clique nele com o botão direito e escolha **Extrair** (na própria public_html).
4. Confira se o `index.html` ficou direto dentro de `public_html`, e não em uma subpasta.
5. Apague o .zip de lá e abra o seu domínio.

Abrir o `index.html` com dois cliques no computador não mostra os produtos: o navegador bloqueia a leitura do `products.json`. Publicado, funciona.

O endereço atual (`https://aldeclin.github.io/verbo-de-vida/`) está no começo do `index.html`. Se mudar de domínio, troque-o ali para a imagem continuar aparecendo ao compartilhar o site no WhatsApp.

## 2. Trocar a imagem do banner

Substitua os arquivos dentro de `assets/`, **com o mesmo nome**:

| Arquivo | Onde aparece | Tamanho |
|---|---|---|
| `banner.jpg` | Computador | 2172 x 724 px (proporção 3:1) |
| `banner-mobile.jpg` | Celular e tablet em pé | 1080 x 720 px |

- No computador, o texto e o botão ficam por cima da imagem. Deixe os 45% da esquerda claros e sem nada importante.
- Não escreva o título na arte: ele já está no site.
- Tente ficar abaixo de 300 KB por imagem.
- Se a imagem antiga continuar aparecendo, atualize com Ctrl + F5.

## 3. Produtos (products.json)

Abra com o Bloco de Notas ou pelo editor da Hostinger. Guarde uma cópia antes. Cada produto é um bloco assim:

    {
      "id": "MLB123",
      "nome": "Terço de madeira",
      "categoria": "joias",
      "preco": 29.90,
      "preco_original": 39.90,
      "desconto": 25,
      "consultado_em": "2026-12-25",
      "vendidos": "+100 vendidos",
      "ranking": { "posicao": 3, "lista": "Esculturas" },
      "imagem": "https://http2.mlstatic.com/....webp",
      "link": "https://meli.la/xxxxxxx"
    }

- **Adicionar:** copie um bloco, cole depois de outro e troque os dados. O `id` não pode repetir.
- **Remover:** apague o bloco inteiro, do `{` ao `}`.
- **Editar preço:** mude `preco` e também `consultado_em` (ano-mês-dia).
- **Vírgulas:** os blocos são separados por vírgula, e o último não leva vírgula.
- **Preços:** use ponto e não escreva R$: `29.90`.
- **Sem desconto ou sem posição no anúncio:** escreva `null` (sem aspas) em `preco_original`, `desconto` ou `ranking`. Se não houver número de vendas, use `""` em `vendidos`.
- **Preço com condição:** se o anúncio exigir cupom, acrescente a linha `"condicao": "com cupom",` depois de `desconto`. O texto aparece ao lado do preço.
- **Categorias:** `estatuetas`, `esculturas`, `joias`, `livros`, `camisetas`, `festas`, `veiculos`, `moda`.
- **Imagem:** no anúncio, clique com o botão direito na foto e copie o endereço da imagem.
- **Link:** gere pelo botão Compartilhar da barra de afiliados, com a sua conta. O link comum do produto não gera comissão.
- Ao revisar tudo, mude também `atualizado_em`, no começo do arquivo.

Se os produtos sumirem depois de uma edição, quase sempre é vírgula ou aspas faltando. Cole o conteúdo em https://jsonlint.com para achar a linha.

## 4. Página inicial (curadoria)

A página inicial mostra 13 itens escolhidos, definidos na parte `curadoria` do `products.json`:

- `hoje`: a indicação em destaque.
- `secoes`: "Para sua oração diária", "Para fortalecer a família" e "Para presentear com fé", com 4 itens cada.

Cada item tem `id` (o mesmo do produto na lista), `titulo` (curto) e `frase` (uma linha sobre para que serve). Foto, preço e link vêm do produto. Para trocar um item, mude os três campos. Se o produto sair da lista, ele também some da página inicial.

O catálogo completo, com busca, filtros e favoritos, abre em **Indicações** ou em **Ver todas as indicações**. "Mais procurados" usa o `ranking`, que vem das listas de mais vendidos do Mercado Livre.

## Google Analytics

No `index.html`, procure `GOOGLE ANALYTICS`, troque `G-XXXXXXXXXX` pelo seu ID e apague as duas linhas marcadas com `##`. Depois faça o mesmo em `politica-de-privacidade.html`, onde o aviso já está escrito.
