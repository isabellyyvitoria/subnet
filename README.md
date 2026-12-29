<div align="center">

<img src="assets/previa.svg" alt="Faixa do projeto subnet: Calculadora visual de sub-rede" width="100%" />

# subnet

**Um endereço IP é dividido entre rede e hosts. Mas onde fica essa divisão — e o que muda quando ela se move?**

[![Testar agora](https://img.shields.io/badge/Testar_agora-0B2A5B?style=for-the-badge)](https://isabellyyvitoria.github.io/subnet/)

</div>

Calcular sub-redes no papel é uma etapa importante do estudo de redes, mas o resultado sozinho não mostra o que aconteceu com os bits. A **subnet** é uma calculadora visual de sub-rede IPv4 criada para enxergar esse processo: ao informar um endereço e um prefixo, a tela mostra os 32 bits separados entre rede e host, a faixa de endereços do bloco, a operação AND com a máscara e a divisão do bloco em sub-redes menores, tudo atualizado na hora.

A proposta é transformar um cálculo que costuma ser decorado em algo que dá para ver, testar e explicar: mover o prefixo, inverter um bit e observar o endereço de rede, o broadcast e a quantidade de hosts mudarem juntos.

## 01. Visão geral

| Informações | Detalhes |
| --- | --- |
| Projeto | subnet |
| Categoria | Calculadora visual e ferramenta de estudo |
| Segmento | Redes de Computadores |
| Finalidade | Visualizar e praticar o cálculo de sub-redes IPv4 |
| Formato | Aplicação web |
| Desenvolvedora | Isabelly Santos |

## 02. Problema identificado

Quem estuda endereçamento IP costuma encontrar duas dificuldades ao mesmo tempo.

A primeira é o cálculo em si: encontrar o endereço de rede, o broadcast e a faixa de hosts utilizáveis exige trabalhar com bits, máscara e prefixo, e um erro pequeno no meio do caminho muda o resultado inteiro.

A segunda é a compreensão: mesmo acertando a conta, nem sempre fica claro por que a divisão entre rede e host cai em determinado ponto, por que dois endereços do bloco não podem ser atribuídos a equipamentos ou o que acontece quando um bloco é dividido em redes menores.

Sem essa visão, o cálculo vira uma sequência de passos decorados, difícil de aplicar quando aparece uma rede real para planejar ou um problema de conectividade para investigar.

## 03. Objetivo do projeto

Desenvolver uma ferramenta que mostre o cálculo de sub-rede de forma visual e interativa, ligando cada resultado aos bits que o produziram.

O projeto busca:

* Mostrar a divisão dos 32 bits entre rede e host para qualquer prefixo de /0 a /32.
* Apresentar endereço de rede, broadcast, faixa utilizável e contagens de forma imediata.
* Explicar como o endereço de rede é encontrado, com a operação AND entre o IP e a máscara.
* Demonstrar a divisão de um bloco em sub-redes menores, emprestando bits da parte de host.
* Oferecer um exercício rápido para praticar o cálculo sem depender da calculadora.
* Avisar quando o endereço informado é o endereço de rede ou o broadcast, que não devem ser atribuídos a um host.

## 04. Como funciona

### 1. Informe o endereço e o prefixo

O endereço IPv4 pode ser digitado sozinho ou já no formato com prefixo, como `192.168.1.10/24`. O prefixo também pode ser ajustado por um controle deslizante ou pelo campo numérico, e a máscara de sub-rede correspondente aparece ao lado.

Endereços e prefixos inválidos são recusados com uma mensagem que indica onde está o problema, em vez de gerar um resultado errado.

### 2. Veja o resumo do bloco

O painel principal apresenta o endereço de rede, a faixa de hosts utilizáveis, a quantidade de hosts, o total de endereços do bloco, o broadcast e o tipo do endereço, como privado, público ou loopback. Um botão copia um resumo do cálculo em texto, pronto para colar em anotações ou documentação.

### 3. Explore os 32 bits

Os quatro octetos são exibidos bit a bit, com cores diferentes para a parte de rede e a parte de host e o peso de cada bit dentro do octeto. Tocar em um bit inverte o valor dele e atualiza todo o cálculo, o que permite testar hipóteses e ver o efeito de cada bit no endereço.

### 4. Confira a faixa e o resultado completo

Uma faixa visual separa o endereço de rede, os hosts utilizáveis e o broadcast. Abaixo, o resultado completo reúne máscara, máscara curinga, primeiro e último host utilizável, contagens, bits de rede e de host, tipo do endereço e classe tradicional, com observações para casos especiais, como /31 em enlaces ponto a ponto, /32 de host único e blocos reservados para documentação.

### 5. Divida a rede em sub-redes menores

É possível dividir o bloco atual em 2, 4, 8 ou 16 sub-redes de mesmo tamanho. A tela mostra quantos bits foram emprestados da parte de host, o novo prefixo e uma tabela com o endereço, a faixa utilizável e o broadcast de cada sub-rede.

### 6. Entenda a operação AND e pratique

A seção da operação AND mostra o IP, a máscara e o resultado bit a bit, que é o endereço de rede — o mesmo raciocínio usado para decidir se um destino está na rede local ou deve ser enviado ao gateway.

Por fim, o exercício rápido apresenta um endereço e pede o endereço de rede e a quantidade de hosts utilizáveis. A conferência indica o acerto ou oferece uma dica ligada ao ponto que faltou, com placar da sessão.

## 05. Conceitos de redes abordados

| Conceito | Como aparece no projeto |
| --- | --- |
| Endereço IPv4 | Quatro octetos, 32 bits, com validação do formato digitado |
| Máscara de sub-rede | Derivada do prefixo e exibida em decimal e em bits |
| CIDR | Prefixo de /0 a /32 indicando quantos bits identificam a rede |
| Endereço de rede | Resultado da operação AND entre o IP e a máscara |
| Broadcast | Último endereço do bloco, usado para falar com todos os hosts |
| Hosts utilizáveis | Endereços entre a rede e o broadcast, com tratamento próprio para /31 e /32 |
| Máscara curinga | Inverso da máscara, usado em configurações de equipamentos de rede |
| Divisão em sub-redes | Empréstimo de bits da parte de host para criar blocos menores |
| Tipos de endereço | Privado, público, loopback, link-local, multicast, CGNAT, documentação e reservado |
| Classe tradicional | Referência histórica A, B, C, D e E, apresentada ao lado da leitura em CIDR |

## 06. Tecnologias utilizadas

<div align="center">

<img height="20" src="https://img.shields.io/badge/HTML-0B2A5B?style=flat-square&logo=html5&logoColor=white" alt="HTML" />
<img height="20" src="https://img.shields.io/badge/CSS-0B2A5B?style=flat-square&logo=css3&logoColor=white" alt="CSS" />
<img height="20" src="https://img.shields.io/badge/JavaScript-0B2A5B?style=flat-square&logo=javascript&logoColor=white" alt="JavaScript" />

</div>

| Tecnologia | Aplicação |
| --- | --- |
| HTML5 | Estrutura e conteúdo da página |
| CSS3 | Apresentação visual, responsividade e tema claro e escuro |
| JavaScript | Lógica do cálculo, validação e interações da tela |
| Git | Controle de versão |
| GitHub | Organização do código |

A estrutura do projeto separa estrutura, apresentação e lógica em arquivos próprios: `index.html`, `style.css` e `script.js`.

## 07. Conhecimentos aplicados

O desenvolvimento da subnet permitiu aplicar conhecimentos de:

### Redes de computadores

* Endereçamento IPv4 e leitura dos octetos em binário e decimal.
* Máscara de sub-rede, notação CIDR e máscara curinga.
* Cálculo de endereço de rede, broadcast e faixa de hosts utilizáveis.
* Divisão de um bloco em sub-redes de mesmo tamanho.
* Casos especiais de prefixo, como /0, /31 e /32.
* Identificação de faixas privadas, públicas e reservadas.

### Programação

* Operações bit a bit para aplicar a máscara sobre o endereço.
* Validação de entrada com mensagens de erro específicas.
* Atualização de toda a interface a partir de um único estado: IP e prefixo atuais.
* Geração de exercícios com conferência e dicas.
* Acessibilidade básica, com rótulos, foco visível e alvos de toque adequados ao celular.

## 08. Limitações do projeto

A subnet trabalha apenas com IPv4. Endereços IPv6 seguem outra lógica de prefixo e não fazem parte desta calculadora.

A divisão em sub-redes gera blocos de mesmo tamanho. Ela não cobre o planejamento com tamanhos variados para cada sub-rede, conhecido como VLSM.

A faixa visual de endereços é ilustrativa: os segmentos de rede, hosts e broadcast não são desenhados em proporção ao tamanho real do bloco, para continuarem legíveis em qualquer prefixo.

A calculadora é uma ferramenta de estudo e conferência. Ela não consulta equipamentos nem a rede real, então o resultado deve ser comparado com a configuração planejada antes de ser aplicado em um ambiente de verdade.

## 09. Minha participação

Desenvolvi o projeto de ponta a ponta: a concepção da ferramenta, a lógica do cálculo de sub-rede, a organização da tela em seções que se explicam em sequência e os textos de apoio de cada parte.

Também cuidei da validação das entradas, do tratamento dos casos especiais de prefixo, do exercício de prática e dos testes do cálculo com cenários conhecidos, conferindo rede, broadcast, faixa utilizável e contagens antes de considerar o resultado correto.

## 10. Acesse o projeto

* Testar o projeto: https://isabellyyvitoria.github.io/subnet/
* Repositório: https://github.com/isabellyyvitoria/subnet

---

<div align="center">

**Isabelly Santos**

Técnica em Redes de Computadores e fundadora do TIABC Vagas.

<a href="https://www.linkedin.com/in/isabellysvantos/" title="LinkedIn"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg" alt="LinkedIn" width="22" height="22"/></a>&nbsp;&nbsp;<a href="https://github.com/isabellyyvitoria" title="GitHub"><img src="https://cdn.simpleicons.org/github/8b949e" alt="GitHub" width="22" height="22"/></a>

</div>
