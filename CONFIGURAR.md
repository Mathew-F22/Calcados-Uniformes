# Colocar no ar: passo a passo (GitHub + Firebase)

Tudo é gratuito. São duas partes: o **GitHub** guarda o app e publica o site; o **Firebase** guarda os logins, os pedidos e as fotos. Faça no computador (fica mais fácil que no celular).

---

## Parte 1 · GitHub (5 minutos)

1. Abra **https://github.com/new** (entre com a sua conta, a mesma do app de selos).
2. Em **Repository name** escreva: `Calcados-Uniformes`
3. Marque **Public**. (O site grátis do GitHub Pages só funciona em repositório público. Os dados não ficam no repositório, ficam no Firebase, protegidos por senha.)
4. Não marque nenhuma outra opção. Clique em **Create repository**.
5. Volte ao projeto no Claude e adicione esse repositório em **Configurações do projeto → Repositórios** (o mesmo lugar onde está o `Selos-Inspe-o`). Assim eu consigo enviar o app para lá.
6. Depois que eu avisar que enviei: no repositório, clique em **Settings → Pages** (menu da esquerda) e, em **Source**, escolha **GitHub Actions**. Não precisa salvar mais nada.

O endereço do app vai ser: **https://mathew-f22.github.io/Calcados-Uniformes/**

---

## Parte 2 · Firebase (10 minutos)

### 2.1 Criar o projeto
1. Abra **https://console.firebase.google.com** e clique em **Criar um projeto** (ou **Adicionar projeto**).
2. Nome: `calcados-uniformes` → **Continuar**.
3. Desligue o **Google Analytics** (não precisa) → **Criar projeto** → **Continuar**.

### 2.2 Ligar o login
1. No menu da esquerda: **Criação (Build) → Authentication → Vamos começar**.
2. Na aba **Método de login**, clique em **E-mail/senha**, ligue a **primeira** chave (Ativar) e clique em **Salvar**.
   (Os colaboradores **não** usam e-mail. O app cria um login técnico a partir da matrícula.)
3. Ainda em Authentication, aba **Configurações → Domínios autorizados → Adicionar domínio**, escreva `mathew-f22.github.io` e clique em **Adicionar**.

### 2.3 Criar o banco de dados
1. Menu da esquerda: **Criação (Build) → Firestore Database → Criar banco de dados**.
2. Edição **Standard** (se perguntar) → **Avançar**.
3. Local: **southamerica-east1 (São Paulo)** → **Avançar**.
4. Escolha **Iniciar no modo de produção** → **Criar**.
5. Quando abrir, clique na aba **Regras**. Apague tudo o que estiver lá, cole o conteúdo do arquivo **`firestore.rules`** (está na pasta do app) e clique em **Publicar**.

### 2.4 Pegar a configuração do app
1. Clique na **engrenagem** ao lado de "Visão geral do projeto" → **Configurações do projeto**.
2. Role até **Seus apps** e clique no ícone **`</>`** (Web).
3. Apelido: `app` → **Registrar app** (não marque Hosting).
4. Vai aparecer um bloco com `const firebaseConfig = { apiKey: ..., authDomain: ..., projectId: ... }`. **Copie esse bloco e me mande aqui.** Esses valores não são senha: a proteção vem das regras que você colou.

Pronto. Eu coloco a configuração no app, publico, e te mando o link.

---

## Parte 3 · Primeiro acesso

1. Abra o link do app. Vai aparecer **"Vamos configurar o sistema"**.
2. Preencha seu nome, sua matrícula e uma senha. Você vira o **Gestor** (acesso total).
3. Em **ADMs e compradores**, crie os ADMs e o comprador. Cada ADM cadastra o próprio time em **Colaboradores**.
4. Para carregar o histórico antigo: **Colaboradores → Importar retiradas** (aceita colar da planilha ou um arquivo CSV).
5. Mande o link para os colaboradores. No celular: Chrome → menu ⋮ → **Instalar app**; iPhone: Safari → Compartilhar → **Adicionar à Tela de Início**.

## Plano gratuito (Spark): quanto cabe

- Banco: 1 GB. As fotos são reduzidas no próprio celular (cerca de 150 a 300 KB cada), então cabem alguns milhares de fotos.
- Quando estiver enchendo: **Parâmetros → Apagar fotos antigas** apaga as fotos de pedidos encerrados há mais de 12 meses (o pedido continua no histórico).
- O Firebase Storage (lugar próprio para fotos) não é gratuito em projetos novos, por isso as fotos ficam no banco.
