(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var POR_VEZ = 20;
  var FAIXAS = [[0, 50], [50, 100], [100, 200], [200, Infinity]];
  var VISOES = {
    ofertas: { titulo: 'Ofertas', filtro: function (p) { return p.desconto; }, ordem: 'desconto' },
    'super-ofertas': { titulo: 'Super ofertas: 40% OFF ou mais', filtro: function (p) { return p.desconto >= 40; }, ordem: 'desconto' },
    'mais-vendidos': { titulo: 'Mais vendidos no Mercado Livre', filtro: function (p) { return p.ranking; }, ordem: 'ranking' },
    favoritos: { titulo: 'Meus favoritos', filtro: function (p) { return favs.indexOf(p.id) >= 0; } },
    produtos: { titulo: 'Todos os produtos' }
  };
  var dados = { categorias: [], produtos: [] };
  var visao = '', limite = POR_VEZ;
  var favs = lerFavs();

  function lerFavs() {
    try { var f = JSON.parse(localStorage.getItem('vdv-favoritos')); return Array.isArray(f) ? f : []; } catch (e) { return []; }
  }
  function salvarFavs() { try { localStorage.setItem('vdv-favoritos', JSON.stringify(favs)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function url(u) { return /^https:\/\//i.test(u) ? esc(u) : '#'; }
  function reais(n) { return 'R$ ' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d),)/g, '.'); }
  function dia(iso) { var p = String(iso || dados.atualizado_em || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] : ''; }
  function limpo(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function ic(id, extra) { return '<svg aria-hidden="true" ' + (extra || '') + '><use href="#' + id + '"/></svg>'; }
  function nomeCat(id) { var c = dados.categorias.filter(function (x) { return x.id === id; })[0]; return c ? c.nome : ''; }

  var LINK = 'target="_blank" rel="sponsored nofollow noopener"';

  function card(p) {
    var fav = favs.indexOf(p.id) >= 0, l = url(p.link);
    var zap = 'https://wa.me/?text=' + encodeURIComponent('Olha o que encontrei: ' + p.nome + '\n' + p.link);
    var extra = [];
    if (p.ranking) extra.push(p.ranking.posicao + 'º mais vendido em ' + p.ranking.lista);
    if (p.vendidos) extra.push(p.vendidos);
    return '<article class="card">' +
      '<a class="foto" href="' + l + '" ' + LINK + ' tabindex="-1" aria-hidden="true"><img src="' + url(p.imagem) + '" alt="' + esc(p.nome) + '" width="300" height="300" loading="lazy" decoding="async"></a>' +
      (p.desconto ? '<span class="selo">' + esc(p.desconto) + '% OFF</span>' : '') +
      '<button class="fav" data-fav="' + esc(p.id) + '" aria-pressed="' + fav + '" aria-label="Favoritar ' + esc(p.nome) + '">' + ic('i-coracao') + '</button>' +
      '<h3><a href="' + l + '" ' + LINK + '>' + esc(p.nome) + '</a></h3>' +
      '<p class="info">' + esc(extra.join(' · ')) + '</p>' +
      '<div class="precos">' + (p.preco_original ? '<s><span class="oculto">Preço anterior no anúncio: </span>' + reais(p.preco_original) + '</s>' : '') +
      '<strong>' + reais(p.preco) + '</strong>' + (p.condicao ? ' <small>' + esc(p.condicao) + '</small>' : '') + '</div>' +
      '<p class="consulta">Preço consultado em ' + dia(p.consultado_em) + '<br><a href="' + l + '" ' + LINK + '>Ver preço atual no Mercado Livre</a></p>' +
      '<div class="acoes"><a class="btn" href="' + l + '" ' + LINK + '>Ver no Mercado Livre</a>' +
      '<a class="zap" href="' + esc(zap) + '" target="_blank" rel="noopener" aria-label="Compartilhar ' + esc(p.nome) + ' no WhatsApp">' + ic('i-zap') + '</a></div>' +
      '</article>';
  }
  function mini(p) {
    return '<li><a href="' + url(p.link) + '" ' + LINK + '><b>' + esc(p.ranking.posicao) + 'º</b><img src="' + url(p.imagem) + '" alt="" width="72" height="72" loading="lazy">' +
      '<span>' + esc(p.nome) + '<small>em ' + esc(p.ranking.lista) + '</small></span></a></li>';
  }

  function alta(p, copia) {
    return '<a href="' + url(p.link) + '" ' + LINK + (copia ? ' tabindex="-1" aria-hidden="true"' : '') + '>' +
      '<span class="alta-foto"><img src="' + url(p.imagem) + '" alt="" width="50" height="50"><b>' + esc(p.ranking.posicao) + 'º</b></span>' +
      '<span class="alta-txt"><span class="alta-nome">' + esc(p.nome) + '</span><strong>' + reais(p.preco) + '</strong><small>' +
      esc(p.condicao || 'em ' + p.ranking.lista) + '</small></span></a>';
  }
  function montarAlta() {
    var l = ordenar(dados.produtos.filter(function (p) { return p.ranking; }), 'ranking').slice(0, 12);
    if (!l.length) return;
    // a lista vai duas vezes para a volta não ter emenda
    $('#alta-trilho').innerHTML = l.map(function (p) { return alta(p); }).join('') + l.map(function (p) { return alta(p, true); }).join('');
    $('#alta-trilho').style.setProperty('--tempo', l.length * 5 + 's');
    $('#alta-data').textContent = 'Preços de ' + dia();
    $('#alta').hidden = false;
    // Aparelhos com animações desligadas: em vez de deslizar, a faixa troca de produto a cada 4 segundos
    var calmo = window.matchMedia('(prefers-reduced-motion: reduce)'), j = $('.alta-janela');
    setInterval(function () {
      if (!calmo.matches || $('#alta').classList.contains('parada') || j.matches(':hover, :focus-within')) return;
      var w = $('#alta-trilho a').offsetWidth;
      j.scrollLeft = (Math.round(j.scrollLeft / w) + 1) % l.length * w;
    }, 4000);
  }
  $('#alta-pausa').onclick = function () {
    var parada = $('#alta').classList.toggle('parada');
    this.setAttribute('aria-label', parada ? 'Continuar a faixa' : 'Pausar a faixa');
    this.querySelector('use').setAttribute('href', parada ? '#i-tocar' : '#i-pausa');
  };

  function ordenar(l, modo) {
    var f = {
      menor: function (a, b) { return a.preco - b.preco; },
      maior: function (a, b) { return b.preco - a.preco; },
      desconto: function (a, b) { return (b.desconto || 0) - (a.desconto || 0); },
      ranking: function (a, b) { return a.ranking.posicao - b.ranking.posicao; }
    }[modo];
    return f ? l.slice().sort(f) : l;
  }

  function desenhar() {
    var termo = $('#busca').value.trim(), cat = $('#f-cat').value;
    var faixas = $$('[name=preco]:checked').map(function (x) { return FAIXAS[x.value]; });
    var v = VISOES[visao] || VISOES.produtos, palavras = limpo(termo).split(/\s+/).filter(Boolean);
    var l = dados.produtos.filter(function (p) {
      if (v.filtro && !v.filtro(p)) return false;
      if (cat && p.categoria !== cat) return false;
      if (faixas.length && !faixas.some(function (f) { return (p.preco > f[0] || f[0] === 0) && p.preco <= f[1]; })) return false;
      return palavras.every(function (w) { return p._busca.indexOf(w) >= 0; });
    });
    l = ordenar(l, $('#ordem').value || v.ordem);

    var nFiltros = (cat ? 1 : 0) + faixas.length;
    var home = !visao && !termo && !nFiltros;
    $('#home').hidden = !home;
    $('#banner').hidden = !home;

    var titulo = v.titulo;
    if (termo) titulo = 'Resultados para “' + termo + '”';
    else if (cat) titulo = visao && visao !== 'produtos' ? v.titulo + ' em ' + nomeCat(cat) : nomeCat(cat);
    $('#lista-titulo').textContent = titulo;
    $('#lista-conta').textContent = l.length + (l.length === 1 ? ' produto.' : ' produtos.');
    $('#g-lista').innerHTML = l.slice(0, limite).map(card).join('');
    $('#mais').hidden = l.length <= limite;
    $('#vazio').hidden = l.length > 0 || !dados.produtos.length;
    $('#vazio-txt').textContent = visao === 'favoritos' && !favs.length
      ? 'Você ainda não salvou nenhum produto. Toque no coração de um produto para guardá-lo aqui.'
      : 'Nenhum produto encontrado. Tente outra palavra ou limpe os filtros.';
    $('#conta-filtros').hidden = !nFiltros;
    $('#conta-filtros').textContent = nFiltros;
    $('#ver-filtros').textContent = l.length === 1 ? 'Ver 1 produto' : 'Ver ' + l.length + ' produtos';
    $$('#cats a').forEach(function (a) {
      if (a.dataset.cat === (cat || (visao === 'produtos' ? '' : null))) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  function contaFavs() {
    $$('[data-conta-fav]').forEach(function (b) { b.textContent = favs.length; b.hidden = !favs.length; });
    $$('[data-fav]').forEach(function (b) { b.setAttribute('aria-pressed', favs.indexOf(b.dataset.fav) >= 0); });
  }

  function zerar() {
    $('#busca').value = ''; $('#f-cat').value = ''; $('#ordem').value = '';
    $$('[name=preco]').forEach(function (x) { x.checked = false; });
  }

  // Endereços: #ofertas, #favoritos, #cat-livros... (o botão Voltar do navegador funciona)
  function rota(inicial) {
    var h = decodeURIComponent(location.hash.slice(1));
    if (h && h !== 'inicio' && !VISOES[h] && h.indexOf('cat-') !== 0) return;
    zerar();
    visao = VISOES[h] ? h : '';
    if (h.indexOf('cat-') === 0) $('#f-cat').value = h.slice(4);
    if (h.indexOf('cat-') === 0 && !$('#f-cat').value) $('#f-cat').value = '';
    limite = POR_VEZ;
    desenhar();
    if (visao || $('#f-cat').value) irLista(true); else if (!inicial) window.scrollTo(0, 0);
  }
  function irLista(foco) {
    $('#conteudo').scrollIntoView();
    if (foco) $('#lista-titulo').focus({ preventScroll: true });
  }
  function filtrou() {
    limite = POR_VEZ;
    desenhar();
    var y = $('#conteudo').getBoundingClientRect().top;
    if (y < 0) irLista();
  }

  // Setas das categorias: só aparecem quando há mais botões para o lado
  function setas() {
    var c = $('#cats'), max = c.scrollWidth - c.clientWidth;
    $('[data-rolar="-1"]').hidden = c.scrollLeft < 8;
    $('[data-rolar="1"]').hidden = c.scrollLeft > max - 8;
  }
  $$('[data-rolar]').forEach(function (b) {
    b.onclick = function () { $('#cats').scrollBy({ left: b.dataset.rolar * $('#cats').clientWidth * 0.7 }); };
  });
  $('#cats').addEventListener('scroll', setas, { passive: true });
  window.addEventListener('resize', setas);

  // Painel de filtros no celular
  function painel(abrir) {
    $('#filtros').classList.toggle('aberto', abrir);
    $('#veu').hidden = !abrir;
    document.body.classList.toggle('travado', abrir);
    $('#abrir-filtros').setAttribute('aria-expanded', abrir);
    $(abrir ? '#fechar-filtros' : '#abrir-filtros').focus({ preventScroll: true });
  }
  function menuCat(abrir) { $('#lista-cat').hidden = !abrir; $('#btn-cat').setAttribute('aria-expanded', abrir); }

  $('#abrir-filtros').onclick = function () { painel(true); };
  $('#fechar-filtros').onclick = $('#veu').onclick = function () { painel(false); };
  $('#ver-filtros').onclick = function () { painel(false); irLista(); };
  $('#abrir-menu').onclick = function () { $('#menu').showModal(); };
  $('#btn-cat').onclick = function () { menuCat($('#lista-cat').hidden); };
  $('#busca').addEventListener('input', function () { visao = ''; filtrou(); }); // a busca procura no site todo
  $('#form-busca').onsubmit = function (e) { e.preventDefault(); $('#busca').blur(); irLista(); };
  $('#f-cat').onchange = filtrou;
  $('#ordem').onchange = function () { limite = POR_VEZ; desenhar(); };
  $$('[name=preco]').forEach(function (x) { x.onchange = filtrou; });
  $('#mais').onclick = function () {
    var n = limite; limite += POR_VEZ; desenhar();
    var a = $$('#g-lista h3 a')[n]; if (a) a.focus({ preventScroll: true });
  };

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if ($('#filtros').classList.contains('aberto')) painel(false);
    if (!$('#lista-cat').hidden) { menuCat(false); $('#btn-cat').focus(); }
  });
  document.addEventListener('click', function (e) {
    var t = e.target, b = t.closest('[data-fav]');
    if (b) {
      var i = favs.indexOf(b.dataset.fav);
      if (i >= 0) favs.splice(i, 1); else favs.push(b.dataset.fav);
      salvarFavs(); contaFavs();
      if (visao === 'favoritos') desenhar();
      return;
    }
    if (t.closest('[data-limpar]')) { zerar(); if (visao === 'favoritos' && t.closest('#vazio')) visao = 'produtos'; filtrou(); }
    if (t.id === 'menu' || t.closest('[data-fechar]') || t.closest('#menu a')) $('#menu').close();
    if (!t.closest('.menu-cat') || t.closest('#lista-cat a')) menuCat(false);
    // clicar de novo no mesmo endereço também reaplica a visão
    var a = t.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === location.hash) rota();
  });
  document.addEventListener('error', function (e) {
    if (e.target.tagName === 'IMG' && e.target.closest('.foto')) e.target.closest('.foto').classList.add('sem-foto');
  }, true);
  window.addEventListener('hashchange', function () { rota(); });
  window.addEventListener('storage', function () { favs = lerFavs(); contaFavs(); if (visao === 'favoritos') desenhar(); });
  window.addEventListener('scroll', function () { $('#btn-topo').hidden = window.scrollY < 700; }, { passive: true });

  fetch('products.json', { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (d) {
    dados = d;
    d.produtos.forEach(function (p) { p._busca = limpo(p.nome + ' ' + nomeCat(p.categoria)); });
    var links = d.categorias.map(function (c) { return '<a href="#cat-' + esc(c.id) + '">' + esc(c.nome) + '</a>'; }).join('');
    $$('[data-lista-cat]').forEach(function (n) { n.innerHTML = links + '<a href="#produtos">Todos os produtos</a>'; });
    $('#cats').innerHTML = d.categorias.map(function (c) {
      var id = document.getElementById('c-' + c.id) ? c.id : 'todas';
      return '<a href="#cat-' + esc(c.id) + '" data-cat="' + esc(c.id) + '">' + ic('c-' + id) + '<span>' + esc(c.nome) + '</span></a>';
    }).join('') + '<a href="#produtos" data-cat="">' + ic('c-todas') + '<span>Todas as Categorias</span></a>';
    $('#f-cat').insertAdjacentHTML('beforeend', d.categorias.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nome) + '</option>'; }).join(''));
    $$('[data-atualizado]').forEach(function (n) { n.textContent = 'Atualizado em ' + dia() + '.'; });
    $('#g-ofertas').innerHTML = ordenar(d.produtos.filter(function (p) { return p.desconto; }), 'desconto').slice(0, 10).map(card).join('');
    $('#g-ranking').innerHTML = ordenar(d.produtos.filter(function (p) { return p.ranking; }), 'ranking').slice(0, 10).map(mini).join('');
    montarAlta();
    contaFavs();
    setas();
    rota(true);
  }).catch(function (e) {
    console.error(e);
    $('#home').hidden = $('#lista').hidden = true;
    $('#aviso').hidden = false;
    $('#aviso').textContent = location.protocol === 'file:'
      ? 'Os produtos só aparecem com o site publicado na hospedagem (ou em um servidor local). Veja o README.'
      : 'Não foi possível carregar os produtos. Atualize a página para tentar de novo.';
  });
})();
