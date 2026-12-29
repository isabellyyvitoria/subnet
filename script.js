// Calculadora visual de sub-rede — lógica do cálculo e da tela
(function(){
  "use strict";
  var $ = function(id){ return document.getElementById(id); };
  var ipInput = $("ip"), pRange = $("prefixo"), pNum = $("prefixo-num"), pOut = $("prefixo-out");
  var erroEl = $("erro-ip");
  var estado = { ip: null, prefixo: 24, divisao: 4 };
  var fmt = new Intl.NumberFormat("pt-BR");

  // Lê um IPv4 em texto e devolve o número de 32 bits, ou null se inválido.
  function parseIP(txt){
    var partes = String(txt).trim().split(".");
    if(partes.length !== 4) return null;
    var n = 0;
    for(var i=0;i<4;i++){
      var parte = partes[i].trim();
      if(!/^(0|[1-9]\d{0,2})$/.test(parte)) return null;
      var v = parseInt(parte,10);
      if(v > 255) return null;
      n = ((n << 8) | v) >>> 0;
    }
    return n >>> 0;
  }
  /* aceita também o formato colado "192.168.1.10/24" */
  function parseEntrada(txt){
    var pedacos = String(txt).trim().split("/");
    if(pedacos.length > 2) return null;
    var ip = parseIP(pedacos[0]);
    if(ip === null) return null;
    if(pedacos.length === 1) return { ip: ip, prefixo: null };
    var pTxt = pedacos[1].trim();
    if(!/^\d{1,2}$/.test(pTxt)) return null;
    var p = parseInt(pTxt,10);
    if(p > 32) return null;
    return { ip: ip, prefixo: p };
  }
  function ipStr(n){
    return [24,16,8,0].map(function(s){ return (n >>> s) & 255; }).join(".");
  }
  function mascaraDe(p){ return p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0; }
  function bitsStr(n){
    var out = [];
    for(var o=0;o<4;o++){
      var s = "";
      for(var b=0;b<8;b++) s += String((n >>> (31 - (o*8 + b))) & 1);
      out.push(s);
    }
    return out.join(" . ");
  }
  // Classifica o endereço: privado, público, loopback, documentação etc.
  function tipoDe(ip){
    var a = ip >>> 24, b = (ip >>> 16) & 255, c3 = (ip >>> 8) & 255;
    if((a === 192 && b === 0 && c3 === 2) || (a === 198 && b === 51 && c3 === 100) || (a === 203 && b === 0 && c3 === 113)) return "Documentação";
    if(ip === 0) return "Não especificado";
    if(ip === 0xFFFFFFFF) return "Broadcast limitado";
    if(a === 127) return "Loopback";
    if(a === 100 && b >= 64 && b <= 127) return "Compartilhado (CGNAT)";
    if(a === 198 && (b === 18 || b === 19)) return "Teste de desempenho";
    if(a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "Privado";
    if(a === 169 && b === 254) return "Link-local";
    if(a >= 224 && a <= 239) return "Multicast";
    if(a === 0 || a >= 240) return "Reservado";
    return "Público";
  }
  function classeDe(ip){
    var a = ip >>> 24;
    if(a < 128) return "A"; if(a < 192) return "B"; if(a < 224) return "C";
    if(a < 240) return "D (multicast)"; return "E (experimental)";
  }

  // Cálculo central: rede, broadcast, faixa utilizável e contagens.
  function calcular(ip, p){
    var mascara = mascaraDe(p);
    var rede = (ip & mascara) >>> 0;
    var wildcard = (~mascara) >>> 0;
    var bcast = (rede | wildcard) >>> 0;
    var total = Math.pow(2, 32 - p);
    var hosts, primeiro, ultimo;
    if(p === 32){ hosts = 1; primeiro = rede; ultimo = rede; }
    else if(p === 31){ hosts = 2; primeiro = rede; ultimo = bcast; }
    else { hosts = total - 2; primeiro = (rede + 1) >>> 0; ultimo = (bcast - 1) >>> 0; }
    return { ip:ip, p:p, mascara:mascara, rede:rede, bcast:bcast, wildcard:wildcard,
             total:total, hosts:hosts, primeiro:primeiro, ultimo:ultimo };
  }

  /* ----- bits clicáveis ----- */
  var octetosEl = $("octetos");
  var bitBtns = [];
  for(var o=0;o<4;o++){
    var div = document.createElement("div"); div.className = "octeto";
    var cab = document.createElement("div"); cab.className = "cab";
    cab.innerHTML = "<span>Octeto " + (o+1) + "</span><b>0</b>";
    div.appendChild(cab);
    var bits = document.createElement("div"); bits.className = "bits";
    for(var b=0;b<8;b++){
      (function(pos){
        var btn = document.createElement("button");
        btn.type = "button"; btn.className = "bit";
        btn.innerHTML = "0<small>" + Math.pow(2, 7 - (pos % 8)) + "</small>";
        btn.addEventListener("click", function(){
          if(estado.ip === null) return;
          estado.ip = (estado.ip ^ (1 << (31 - pos))) >>> 0;
          ipInput.value = ipStr(estado.ip);
          render();
        });
        bits.appendChild(btn);
        bitBtns[pos] = btn;
      })(o*8 + b);
    }
    div.appendChild(bits);
    octetosEl.appendChild(div);
  }

  /* ----- divisão ----- */
  var divOpcoes = [2,4,8,16];
  var divBotoesEl = $("div-botoes");
  divOpcoes.forEach(function(qtd){
    var btn = document.createElement("button");
    btn.type = "button"; btn.textContent = qtd + " sub-redes";
    btn.setAttribute("aria-pressed", qtd === estado.divisao ? "true" : "false");
    btn.dataset.qtd = qtd;
    btn.addEventListener("click", function(){ estado.divisao = qtd; render(); });
    divBotoesEl.appendChild(btn);
  });

  function renderDivisao(c){
    var divisao = estado.divisao;
    while(divisao > 2 && c.p + Math.log2(divisao) > 32) divisao /= 2;
    var extra = Math.log2(divisao);
    var novoP = c.p + extra;
    Array.prototype.forEach.call(divBotoesEl.children, function(btn){
      var q = parseInt(btn.dataset.qtd,10);
      btn.setAttribute("aria-pressed", q === divisao ? "true" : "false");
      btn.disabled = (c.p + Math.log2(q)) > 32;
      btn.style.opacity = btn.disabled ? ".4" : "";
    });
    var barra = $("div-barra"), tabela = $("div-tabela"), resumo = $("div-resumo");
    barra.innerHTML = ""; tabela.innerHTML = "";
    if(novoP > 32){
      barra.style.display = "none";
      $("div-tabela-wrap").style.display = "none";
      resumo.textContent = "Um /32 já é um único endereço: não sobram bits de host para emprestar. Reduza o prefixo para dividir a rede.";
      return;
    }
    barra.style.display = "";
    $("div-tabela-wrap").style.display = "";
    for(var i=0;i<divisao;i++){
      var seg = document.createElement("div");
      seg.textContent = divisao > 8 ? "" : "/" + novoP;
      barra.appendChild(seg);
    }
    var tamanho = Math.pow(2, 32 - novoP);
    var hostsSub = novoP === 32 ? 1 : novoP === 31 ? 2 : tamanho - 2;
    resumo.innerHTML = "Emprestando <b>" + extra + (extra === 1 ? " bit" : " bits") + "</b> da parte de host, o bloco /" + c.p +
      " vira <b>" + divisao + " sub-redes /" + novoP + "</b>, cada uma com " + fmt.format(tamanho) +
      " endereços e " + fmt.format(hostsSub) + (hostsSub === 1 ? " host utilizável." : " hosts utilizáveis.");
    for(var j=0;j<divisao;j++){
      var base = (c.rede + j * tamanho) >>> 0;
      var sub = calcular(base, novoP);
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>Sub-rede " + (j+1) + "</td>" +
        "<td data-rot=\"Rede\">" + ipStr(sub.rede) + "/" + novoP + "</td>" +
        "<td data-rot=\"Hosts\">" + (novoP === 32 ? ipStr(sub.primeiro) : ipStr(sub.primeiro) + " – " + ipStr(sub.ultimo)) + "</td>" +
        "<td data-rot=\"Broadcast\">" + (novoP >= 31 ? "—" : ipStr(sub.bcast)) + "</td>";
      tabela.appendChild(tr);
    }
  }

  function marcarChips(ip, p){
    Array.prototype.forEach.call(document.querySelectorAll(".chip"), function(chip){
      var ativo = ip !== null && parseIP(chip.dataset.ip) === ip && parseInt(chip.dataset.p,10) === p;
      chip.setAttribute("aria-pressed", ativo ? "true" : "false");
    });
  }

  // Atualiza a tela inteira a partir do IP e do prefixo atuais.
  function render(){
    var entrada = parseEntrada(ipInput.value);
    if(entrada && entrada.prefixo !== null) pRange.value = entrada.prefixo;
    var p = parseInt(pRange.value, 10);
    estado.prefixo = p;
    if(document.activeElement !== pNum) pNum.value = p;
    pOut.textContent = "/" + p;
    $("mascara-txt").textContent = ipStr(mascaraDe(p));

    if(!entrada){
      estado.ip = null;
      ipInput.setAttribute("aria-invalid","true");
      var pedacosErro = ipInput.value.trim().split("/");
      erroEl.textContent = pedacosErro.length === 2 && parseIP(pedacosErro[0]) !== null
        ? "Prefixo inválido. Depois da barra, use um número de 0 a 32, como em 192.168.1.10/24."
        : "Endereço inválido. Use quatro números de 0 a 255 separados por ponto, como 192.168.1.10, ou o formato 192.168.1.10/24.";
      erroEl.classList.add("on");
      document.body.classList.add("invalido");
      $("copiar").disabled = true;
      bitBtns.forEach(function(btn){ btn.disabled = true; });
      Array.prototype.forEach.call(divBotoesEl.children, function(btn){ btn.disabled = true; });
      marcarChips(null, p);
      return;
    }
    var ip = entrada.ip;
    estado.ip = ip;
    ipInput.removeAttribute("aria-invalid");
    erroEl.classList.remove("on");
    document.body.classList.remove("invalido");
    $("copiar").disabled = false;
    bitBtns.forEach(function(btn){ btn.disabled = false; });
    marcarChips(ip, p);

    var c = calcular(ip, p);

    $("r-rot").textContent = p === 32 ? "Endereço do host" : "Endereço de rede";
    $("r-rede").textContent = ipStr(c.rede) + "/" + p;
    $("r-faixa").innerHTML =
      p === 32 ? "Host utilizável: <b>" + ipStr(c.primeiro) + "</b>" :
      p === 31 ? "Hosts utilizáveis: <b>" + ipStr(c.primeiro) + "</b> e <b>" + ipStr(c.ultimo) + "</b> (enlace ponto a ponto)" :
      "Hosts utilizáveis de <b>" + ipStr(c.primeiro) + "</b> até <b>" + ipStr(c.ultimo) + "</b>";
    var aviso = $("aviso-host");
    if(p < 31 && ip === c.rede){
      aviso.textContent = "O endereço informado é o endereço de rede desta sub-rede: ele nomeia a rede e não deve ser atribuído a um host.";
      aviso.hidden = false;
    } else if(p < 31 && ip === c.bcast){
      aviso.textContent = "O endereço informado é o broadcast desta sub-rede: ele fala com todos os hosts e não deve ser atribuído a um host.";
      aviso.hidden = false;
    } else {
      aviso.textContent = "";
      aviso.hidden = true;
    }
    $("r-hosts").textContent = fmt.format(c.hosts);
    $("r-total").textContent = fmt.format(c.total);
    $("r-bcast").textContent = p >= 31 ? "—" : ipStr(c.bcast);
    $("r-tipo").textContent = tipoDe(ip);

    /* bits */
    $("leg-rede").textContent = p;
    $("leg-host").textContent = 32 - p;
    for(var pos=0;pos<32;pos++){
      var valor = (ip >>> (31 - pos)) & 1;
      var btn = bitBtns[pos];
      btn.className = "bit " + (pos < p ? "rede" : "host");
      btn.innerHTML = valor + "<small>" + Math.pow(2, 7 - (pos % 8)) + "</small>";
      btn.setAttribute("aria-label", "Bit " + (pos+1) + ", valor " + valor + (pos < p ? ", parte da rede" : ", parte do host") + ". Toque para inverter.");
    }
    var cabs = octetosEl.querySelectorAll(".cab b");
    for(var o=0;o<4;o++) cabs[o].textContent = (ip >>> (24 - o*8)) & 255;
    $("divisor-nota").innerHTML = p === 0
      ? "Com <b>/0</b> nenhum bit identifica a rede: o bloco cobre todos os endereços IPv4."
      : p === 32
      ? "Com <b>/32</b> todos os bits identificam o host: é uma rota para um único endereço."
      : p === 1
      ? "A divisão cai depois do bit <b>1</b>: o primeiro bit é igual para todos os hosts desta rede, e os 31 restantes diferenciam um host do outro."
      : p === 31
      ? "A divisão cai depois do bit <b>31</b>: os 31 primeiros bits são iguais para os dois hosts do enlace, e o bit restante diferencia um do outro."
      : "A divisão cai depois do bit <b>" + p + "</b>: os " + p + " primeiros bits são iguais para todos os hosts desta rede, e os " + (32-p) + " restantes diferenciam um host do outro.";

    /* faixa */
    var especial = p >= 31;
    $("f-rede-seg").style.display = especial ? "none" : "";
    $("f-bcast-seg").style.display = especial ? "none" : "";
    $("f-rede-leg").style.display = especial ? "none" : "";
    $("f-bcast-leg").style.display = especial ? "none" : "";
    $("faixa-sub").textContent =
      p === 32 ? "Um /32 é um endereço único: não há endereço de rede nem broadcast separados dele." :
      p === 31 ? "Um /31 tem só dois endereços, e os dois são utilizáveis no enlace ponto a ponto: não há broadcast separado." :
      "O primeiro endereço nomeia a rede e o último é o broadcast, usado para falar com todos os hosts de uma vez. O que sobra no meio é endereço utilizável.";
    $("f-uso-txt").textContent = fmt.format(c.hosts) + (c.hosts === 1 ? " host utilizável" : " hosts utilizáveis");
    $("f-rede-ip").textContent = ipStr(c.rede);
    $("f-meio-ip").textContent = p === 32 ? ipStr(c.primeiro) : ipStr(c.primeiro) + " – " + ipStr(c.ultimo);
    $("f-bcast-ip").textContent = ipStr(c.bcast);

    /* resultados */
    var linhas = [
      ["Endereço informado", ipStr(ip) + "/" + p],
      ["Máscara de sub-rede", ipStr(c.mascara)],
      ["Máscara curinga (wildcard)", ipStr(c.wildcard)],
      ["Endereço de rede", ipStr(c.rede)],
      ["Broadcast", p >= 31 ? "—" : ipStr(c.bcast)],
      ["Primeiro host utilizável", ipStr(c.primeiro)],
      ["Último host utilizável", ipStr(c.ultimo)],
      ["Endereços no bloco", fmt.format(c.total)],
      ["Hosts utilizáveis", fmt.format(c.hosts)],
      ["Bits de rede / de host", p + " / " + (32 - p)],
      ["Tipo do endereço", tipoDe(ip)],
      ["Classe tradicional", classeDe(ip)]
    ];
    $("resultados").innerHTML = linhas.map(function(l){
      return "<div class=\"linha\"><dt>" + l[0] + "</dt><dd>" + l[1] + "</dd></div>";
    }).join("");
    var notas = [];
    if(p === 31) notas.push("Em um /31, usado em enlaces ponto a ponto, os dois endereços são utilizáveis e não há broadcast separado (RFC 3021).");
    if(p === 32) notas.push("Um /32 representa um único host, comum em rotas específicas e endereços de loopback de roteadores.");
    if(p > 0 && p < 8) notas.push("Prefixos abaixo de /8 geram blocos enormes, acima de 16 milhões de endereços. Na prática eles aparecem em rotas padrão e grandes alocações.");
    if(p === 0) notas.push("Um /0 cobre todos os endereços IPv4 e aparece na rota padrão, o caminho para qualquer destino fora das redes conhecidas.");
    var tipo = tipoDe(ip);
    if(tipo === "Documentação") notas.push("Este bloco é reservado para documentação e exemplos: ele não é usado em redes reais.");
    if(tipo === "Loopback") notas.push("Endereços 127.0.0.0/8 apontam para o próprio equipamento e não saem para a rede.");
    if(tipo === "Multicast") notas.push("Endereços multicast entregam o mesmo pacote a um grupo de hosts, sem endereço de rede e broadcast no sentido comum.");
    if(tipo === "Compartilhado (CGNAT)") notas.push("A faixa 100.64.0.0/10 é compartilhada entre a operadora e o cliente, no CGNAT.");
    if(tipo === "Reservado" || tipo === "Broadcast limitado" || tipo === "Não especificado") notas.push("Este endereço é reservado e não é atribuído a hosts em uma rede comum.");
    $("nota-especial").textContent = notas.join(" ");

    renderDivisao(c);

    /* AND */
    $("and-ip").textContent = bitsStr(ip);
    $("and-mascara").textContent = bitsStr(c.mascara);
    $("and-rede").textContent = bitsStr(c.rede);
    $("and-nota").innerHTML = p === 32
      ? "Resultado: <b>" + ipStr(c.rede) + "</b>, o próprio endereço. Uma rota /32 aponta para esse host específico."
      : "Resultado: <b>" + ipStr(c.rede) + "</b>. Qualquer destino cujo AND com a máscara der o mesmo valor está nesta rede; se der diferente, o pacote vai para o gateway.";
  }

  function normalizarCampoIP(){
    var entrada = parseEntrada(ipInput.value);
    if(entrada) ipInput.value = ipStr(entrada.ip);
  }
  ipInput.addEventListener("input", render);
  ipInput.addEventListener("change", function(){ normalizarCampoIP(); render(); });
  ipInput.addEventListener("keydown", function(e){
    if(e.key === "Enter"){ e.preventDefault(); ipInput.blur(); }
  });
  pRange.addEventListener("input", function(){ normalizarCampoIP(); render(); });
  pNum.addEventListener("input", function(){
    var v = parseInt(pNum.value, 10);
    if(isNaN(v) || v < 0 || v > 32) return;
    normalizarCampoIP();
    pRange.value = v; render();
  });
  pNum.addEventListener("change", function(){
    var v = parseInt(pNum.value, 10);
    if(isNaN(v)) v = estado.prefixo;
    v = Math.max(0, Math.min(32, v));
    normalizarCampoIP();
    pRange.value = v;
    pNum.value = v;
    render();
  });
  pNum.addEventListener("keydown", function(e){
    if(e.key === "Enter"){ e.preventDefault(); pNum.blur(); }
  });
  Array.prototype.forEach.call(document.querySelectorAll(".chip"), function(chip){
    chip.addEventListener("click", function(){
      ipInput.value = chip.dataset.ip;
      pRange.value = chip.dataset.p;
      render();
    });
  });

  $("copiar").addEventListener("click", function(){
    if(estado.ip === null) return;
    var c = calcular(estado.ip, estado.prefixo);
    var texto =
      "Sub-rede " + ipStr(c.rede) + "/" + c.p + "\n" +
      "Máscara: " + ipStr(c.mascara) + "\n" +
      "Hosts utilizáveis: " + (c.p === 32 ? ipStr(c.primeiro) : ipStr(c.primeiro) + " – " + ipStr(c.ultimo)) + " (" + fmt.format(c.hosts) + ")\n" +
      (c.p >= 31 ? "" : "Broadcast: " + ipStr(c.bcast) + "\n") +
      "Endereços no bloco: " + fmt.format(c.total);
    var btn = this, original = "Copiar resumo do cálculo";
    function feito(){ btn.textContent = "Resumo copiado"; clearTimeout(btn._volta); btn._volta = setTimeout(function(){ btn.textContent = original; }, 2200); }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(texto).then(feito, function(){ fallback(); });
    } else fallback();
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = texto; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand("copy"); feito(); }catch(e){ btn.textContent = "Não foi possível copiar"; clearTimeout(btn._volta); btn._volta = setTimeout(function(){ btn.textContent = original; }, 2200); }
      document.body.removeChild(ta);
    }
  });

  /* ----- exercício ----- */
  var ex = null, exResolvido = false, acertos = 0, tentativas = 0;
  function novoExercicio(){
    var anterior = ex ? ipStr(ex.ip) + "/" + ex.p : "";
    var ip, p, tentou = 0;
    do {
      var bases = [[192,168],[10,0],[172,16],[192,168],[10,10]];
      var base = bases[Math.floor(Math.random()*bases.length)];
      p = [24,25,26,27,28,22,23][Math.floor(Math.random()*7)];
      ip = ((base[0]<<24) | (base[1]<<16) | (Math.floor(Math.random()*200)+5) << 8 | (Math.floor(Math.random()*250)+2)) >>> 0;
      ex = calcular(ip, p);
      tentou++;
    } while(tentou < 20 && (ip === ex.rede || ip === ex.bcast || ipStr(ip) + "/" + p === anterior));
    exResolvido = false;
    $("ex-conferir").disabled = false;
    $("ex-enunciado").innerHTML = "Um host tem o endereço <b>" + ipStr(ip) + "/" + p + "</b>. Qual é o endereço de rede dele e quantos hosts utilizáveis essa rede comporta?";
    $("ex-rede").value = ""; $("ex-hosts").value = "";
    var r = $("ex-retorno"); r.className = "ex-retorno"; r.textContent = "";
  }
  function conferirExercicio(){
    if(!ex || exResolvido) return;
    var r = $("ex-retorno");
    var redeTxt = $("ex-rede").value.trim(), hostsTxt = $("ex-hosts").value.trim();
    if(!redeTxt || !hostsTxt){
      r.className = "ex-retorno on erro2";
      r.textContent = "Preencha os dois campos antes de conferir: o endereço de rede e a quantidade de hosts utilizáveis.";
      return;
    }
    if(!/^\d+$/.test(hostsTxt) && !/^\d{1,3}(\.\d{3})+$/.test(hostsTxt)){
      r.className = "ex-retorno on erro2";
      r.textContent = "A quantidade de hosts é um número inteiro, como 62 ou 1.022.";
      return;
    }
    var entrada = parseEntrada(redeTxt);
    var redeResp = entrada ? entrada.ip : null;
    var hostsResp = parseInt(hostsTxt.replace(/\./g,""), 10);
    tentativas++;
    if(redeResp === ex.rede && hostsResp === ex.hosts){
      acertos++;
      exResolvido = true;
      $("ex-conferir").disabled = true;
      r.className = "ex-retorno on ok";
      r.innerHTML = "Correto. A rede é <b>" + ipStr(ex.rede) + "/" + ex.p + "</b>, com hosts de <b>" + ipStr(ex.primeiro) + "</b> a <b>" + ipStr(ex.ultimo) + "</b> e broadcast <b>" + ipStr(ex.bcast) + "</b>. Toque em Novo exercício para continuar.";
    } else {
      r.className = "ex-retorno on erro2";
      var dicas = [];
      if(redeResp !== ex.rede) dicas.push("o endereço de rede sai do AND entre o IP e a máscara " + ipStr(ex.mascara));
      if(hostsResp !== ex.hosts) dicas.push("os hosts utilizáveis são 2 elevado a " + (32-ex.p) + ", menos rede e broadcast");
      r.innerHTML = "Ainda não. Dica: " + dicas.join("; ") + ". Tente de novo ou gere outro exercício.";
    }
    $("ex-placar").textContent = "Acertos: " + acertos + " de " + tentativas + (tentativas === 1 ? " tentativa" : " tentativas") + " nesta sessão.";
  }
  $("ex-novo").addEventListener("click", novoExercicio);
  $("ex-conferir").addEventListener("click", conferirExercicio);
  ["ex-rede","ex-hosts"].forEach(function(id){
    $(id).addEventListener("keydown", function(e){
      if(e.key === "Enter"){ e.preventDefault(); conferirExercicio(); }
    });
  });

  novoExercicio();
  render();
})();
