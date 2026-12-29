# Calculadora Visual de Sub-rede IPv4

Aplicação web interativa desenvolvida para realizar cálculos de endereçamento IPv4 e facilitar a compreensão dos conceitos de subnetting por meio de representações visuais e explicações práticas.

O projeto reúne conceitos de Redes de Computadores e desenvolvimento web, permitindo visualizar como um endereço IPv4 é dividido entre bits de rede e bits de host, além de acompanhar os resultados dos cálculos de maneira dinâmica.

Acesse a aplicação: [Calculadora Visual de Sub-rede IPv4](https://isabellyyvitoria.github.io/subnet/)

---

## Sobre o projeto

O subnetting é um dos conceitos fundamentais de Redes de Computadores, mas compreender a divisão de endereços IPv4, máscaras e operações binárias pode ser desafiador durante o aprendizado.

A Calculadora Visual de Sub-rede IPv4 foi desenvolvida para reunir esses cálculos em uma única ferramenta, apresentando não apenas os resultados, mas também parte do processo utilizado para obtê-los.

A aplicação permite inserir um endereço IPv4 e seu prefixo CIDR, visualizar as informações da rede e explorar a representação binária dos endereços.

## Funcionalidades

### Cálculos de endereçamento IPv4

* Identificação do endereço de rede.
* Cálculo do endereço de broadcast.
* Identificação da máscara de sub-rede.
* Cálculo da faixa de hosts utilizáveis.
* Quantidade de endereços e hosts.
* Identificação do prefixo CIDR.

### Visualização binária

* Representação dos 32 bits do endereço IPv4.
* Diferenciação visual entre bits de rede e bits de host.
* Interação com os bits para compreender sua influência no endereço.
* Demonstração da operação lógica AND entre endereço IP e máscara.

### Divisão em sub-redes

* Divisão de blocos em até 16 sub-redes.
* Apresentação dos endereços de rede e broadcast de cada bloco.
* Visualização das faixas correspondentes.

### Recursos adicionais

* Classificação de endereços IPv4.
* Apresentação da máscara curinga (Wildcard Mask).
* Validação de endereços e prefixos.
* Tratamento específico para prefixos /31 e /32.
* Exercícios interativos com correção e dicas.
* Opção de copiar os resultados.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
| --- | --- |
| HTML5 | Estrutura e organização da aplicação |
| CSS3 | Estilização, layout e responsividade |
| JavaScript | Lógica dos cálculos, validações e interações |

O projeto foi desenvolvido com tecnologias web nativas, sem utilização de frameworks.

## Conceitos técnicos aplicados

Durante o desenvolvimento, foram trabalhados conceitos de desenvolvimento web e Redes de Computadores:

### Redes de Computadores

* Endereçamento IPv4.
* Máscaras de sub-rede.
* Notação CIDR.
* Subnetting.
* Endereços de rede e broadcast.
* Faixas de hosts.
* Representação binária.
* Operações lógicas bit a bit.

### Desenvolvimento

* Manipulação do DOM.
* Validação de entradas.
* Operações bitwise em JavaScript.
* Atualização dinâmica de conteúdo.
* Organização de HTML, CSS e JavaScript em arquivos separados.
* Design responsivo.

## Testes e validações

Foram realizados testes com diferentes prefixos CIDR, incluindo /24, /26, /30, /31 e /32, além de cenários envolvendo divisão de blocos e validação de endereços inválidos.

Esses testes ajudaram a verificar o comportamento dos cálculos em diferentes situações de endereçamento IPv4.

## Responsividade

A interface foi desenvolvida para se adaptar a diferentes tamanhos de tela, permitindo utilizar a calculadora tanto em computadores quanto em dispositivos móveis.

## Estrutura do projeto

```text
subnet/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Autoria

**Isabelly Santos**

Técnica em Redes de Computadores e fundadora do TIABC Vagas.

Projeto desenvolvido como iniciativa independente, unindo conhecimentos de Redes de Computadores e desenvolvimento web.

---

Aplicação: https://isabellyyvitoria.github.io/subnet/

Repositório: https://github.com/isabellyyvitoria/subnet
