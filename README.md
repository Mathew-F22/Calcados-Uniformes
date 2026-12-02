# Calçados e Uniformes · Electrolux Group

App instalável no celular (PWA) para os colaboradores pedirem **calçado de segurança** e **uniforme** (camiseta e calça), com fotos do EPI, aprovação do ADM e do comprador, devolutiva SAP e controle da troca a cada 6 meses.

- Site estático (GitHub Pages) + Firebase (Auth e Firestore), tudo no plano gratuito.
- Login por **matrícula e senha**. Nenhum e-mail é pedido.
- Sem configuração do Firebase (`public/js/firebase-config.js` = `null`), roda em **modo demonstração** com dados de exemplo no navegador.
- Passo a passo para colocar no ar: [`CONFIGURAR.md`](CONFIGURAR.md).

## Perfis

| Perfil | O que faz |
|---|---|
| **Colaborador** | Cadastra tamanhos (calçado, camiseta, calça; opção *Especial*), modelo de calçado e time. Pede calçado (6 modelos) ou uniforme com justificativa própria e fotos do EPI. Calçado especial exige foto do botton/laudo ou a declaração de laudo médico. Acompanha cada etapa, recebe o protocolo e os números SAP, pede recurso de recusa e confirma a retirada. |
| **ADM** | Cadastra e gere só o próprio time. Registra a requisição com o nº de protocolo (ou recusa com motivo), analisa recursos, informa pedido SAP (10 caracteres) e código do item (10 dígitos), libera e registra a retirada, registra remessas de uniforme, importa retiradas antigas, imprime relatórios. |
| **Comprador** | Recebe as requisições de todos os times com as fotos e aprova ou recusa (recusa sempre justificada). Painel com a grade aprovada por modelo e tamanho. |
| **Gestor** | Tudo do ADM para todos os times, cria ADMs, compradores e gestores, parâmetros, auditoria e backup. |

## Regras

- **Troca de calçado**: liberada pelo prazo normal a cada *N* meses (padrão 6, em Parâmetros) contados da **data de retirada** do calçado anterior. Antes disso, o pedido é **extraordinário**. Um pedido de calçado por vez.
- **Uniforme**: todo pedido é extraordinário. Entregue em **remessa**: a gestão registra a data da remessa e o app conta a próxima (padrão 90 dias, em Parâmetros). A contagem aparece só para ADMs e gestores.
- **Fluxo**: Solicitado → Requisição (ADM, protocolo) → Comprador (aprova/recusa) → Pedido SAP → Disponível → Retirado. Recusa permite **um recurso** (ajustável).
- **Mudança de tamanho** gera aviso para o gestor e para o ADM do colaborador, com o histórico.
- **Prazos por etapa** (ADM, comprador, SAP) marcam pedidos atrasados.

## Remessas, assinaturas e recenseamento

- **Avisar colaboradores**: quando uma remessa é expedida, o ADM (ou gestor) abre uma campanha com data limite. Cada colaborador recebe um aviso para conferir calçado, camiseta, calça e time.
- **Termos e assinatura**: o colaborador aceita o *Termo de ciência* (não pode pedir nem trocar uniforme da remessa depois de confirmar) e a *Declaração de veracidade e exatidão dos dados*, e assina na tela. Depois disso, camiseta e calça ficam travadas até a campanha ser encerrada.
- **Modo recenseador**: o ADM percorre time por time, confere linha, turno, time e tamanhos, lê os termos e colhe a assinatura no próprio celular ou tablet.
- **Lista de assinaturas** impressa por time, com os tamanhos confirmados e a imagem de cada assinatura (linhas em branco para quem assina à mão).
- **Relatório de remessa de uniformes** (código REM-AAAA-NN): total por peça e tamanho, com código do item, quantos colaboradores usam, preço e valor. Cada colaborador informa na confirmação as peças que usa. O relatório e a lista de assinaturas abrem e fecham juntos; ao encerrar, quantidades e preços ficam congelados. Imprimem juntos ou separados.
- **Etiquetas para recortar** (A4 comum ou adesivo), em três tamanhos: etiqueta de calçado separada e etiqueta de uniforme com camiseta e calça juntas. Todas trazem o código do item e o nº do pedido SAP (10 caracteres cada); sem pedido, sai uma linha para preencher à mão. Origem: remessa, pedidos para retirada ou cadastro atual; atalho no detalhe do pedido.
- **Central de impressão**: todos os relatórios e documentos num só lugar (pedidos pendentes com foto, histórico, tamanhos por ADM ou por time, dados faltando, relatório de remessa, lista de assinaturas, etiquetas, análises). Cada documento abre num visualizador dentro do app antes de imprimir ou salvar em PDF.
- **Trilha da remessa**: avisar → assinaturas → pedido SAP da remessa → fechar e relatório → etiquetas → entrega. O painel mostra os **próximos passos** com atalho para cada tarefa.

## Catálogo, contrato e análises (gestor e comprador)

- **Catálogo**: calçados e peças de uniforme (ex.: camiseta vermelha brigadista, azul operador, laranja coordenador) com código, descrição, nome curto, tamanhos, cor e preço unitário. Criar, alterar, arquivar ou excluir. O preço fica gravado em cada pedido; o código de 10 dígitos já vem preenchido na devolutiva SAP.
- **Contrato vigente**: número, fornecedor e vigência, com aviso nos 60 dias antes do fim.
- **Análises de consumo**: itens entregues por mês, itens com maior saída, gasto por item e gasto mensal de um conjunto escolhido de itens, justificativas e motivos de recusa mais comuns (com os pedidos de cada motivo). Imprime ou salva em PDF.

## Relatórios (impressora ou "Salvar como PDF")

- **Pedidos pendentes**: quantidade por situação; data, código, nome, matrícula, turno, linha, time, administrador, itens e tamanhos, protocolo, pedido SAP e código do item, situação e a foto anexada.
- **Pedido individual** com todas as fotos e o histórico, com campos de assinatura.
- **Histórico** filtrado e **pedidos decididos** (comprador).
- **Relação de pessoal**: tamanhos, modelo, time e dados faltando; agrupada por administrador, time ou turno; com resumo por tamanho.
- CSV de pedidos e de colaboradores.

## Projeções

- Previsão mensal de trocas de calçado (6 meses) pela data de elegibilidade de cada colaborador, mais a média de extraordinários.
- Grade modelo × número prevista para os próximos 3 meses.
- Tempo médio por etapa, taxa de aprovação do comprador e parcela de extraordinários.

## Estrutura

```
public/index.html          app
public/js/app.js           telas
public/js/core/service.js  regras de negócio, permissões, cálculos e dados de demonstração
public/js/fb-api.js        Firebase (login por matrícula, sincronização em tempo real)
public/js/api.js           escolhe Firebase ou demonstração
public/js/photos.js        redução das fotos no celular
public/js/ui.js            janelas estilo macOS/iOS, ícones, gráficos
firestore.rules            regras de segurança (colar no console do Firebase)
.github/workflows/pages.yml publica a pasta public/ no GitHub Pages
```
