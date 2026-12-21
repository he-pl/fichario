# FICHÁRIO

> MVP criado para a conclusão do sprint Front End Avançado da pós-graduação em **Especialização em Desenvolvimento Full Stack** da **PUC Rio**.

**Fichário** é um app simples de fichamento de livros, onde é possivel cadastrar dados de livros e citações associadas a eles, para uso em trabalhos acadêmicos. É uma nova versão do [Citex](https://github.com/he-pl/citex-frontend), criado para o sprint anterior. 

Consiste de um Front-end em React + React Router (Vite), e um back-end simulado em Express com os dados salvos em `server/db.json`.

## VISÃO GERAL
![Captura de tela](thumb.png)

O front-end é organizado da seguinte forma:

### Home
O topo possui um menu para navegação ("Início" e "Livros") e logo abaixo, espaço para abas de livros abertos. Quando o banco de dados já está populado, a página inicial exibe cards com a última citação editada, alem de listas de últimos livros e autores. Caso não haja dados no BD, linka para o formulário  de cadastro de livro.

### Livros
Exibe um formulário para cadastro de livros, com dados que podem ser preenchidos à mão ou via busca por ISBN [API Open Library](https://openlibrary.org/dev/docs/api/books). Abaixo do formulário, uma tabela ordenável/ filtrável com os livros já cadastrados. Os títulos dos livros podem ser clicados para abrir suas páginas individuais.

### Páginas de livro
Ao abrir, cria uma aba com o titulo do livro abaixo da navegação. A página contém um header com informações básicas do livro (editável e expansível para infos completas); um botão que abre o formulário de inserir citação; E uma sequência de cards de citação, com campo de busca para filtragem e ordenação cronológica ou por página. É possível manter mais de uma aba na navegação para consulta rápida, conforme se abre páginas de livro (mas os dados são recuperados toda vez em que se abre uma aba). As abas também podem ser fechadas clicando no "X"

## POSSIBILIDADES
Algumas mudanças no aplicativo cogitadas para o futuro:

### Cadastro de usuários
- Tabela de usuários e implementação de autenticação e permissões

### Projetos
- Funcionalidade para vincular livros e citações a projetos específicos (como um artigo, uma tese, uma resenha). Autor poderá convidar outros usuários para o projeto (como co-autores ou orientador), com prerrogativa de adicionar livros e citações.

### Autores
- Nome clicável na lista da Home, levando para uma versão filtrada por autor da tabela de livros  
- Entidade própria para autores no BD, para possibilitar guardar diferentes pseudônimos, imagem, etc; e possibilitar fazer uma pagina individual de autor, com dados e lista de livros associados à pessoa

### Citações
- Campo de texto com possibilidade de formatação, para cópia mais precisa.

### Livros
- Armazenar imagem da capa 
- exibir as entradas da tabela como cards mais amigáveis, com imagem da capa
- preenchimento automático de citação a partir de Google Lens ou OCR.
- busca de livro e recuperação de dados via Google Lens
- permitir a recuperação de dados de livros por mais parâmetros além do ISBN, e busca em outras APIs.
- paginação da tabela
- shift + click para abrir aba em segundo plano

### Referências 
- Testar usar os dados do BD para gerar automaticamente a referência bibliográfica de um livro, em formatos como ABNT e outros.
- Quando a funcionalidade de projeto estiver instalada, criar uma opção de gerar a lista de referências bibliográficas associadas ao projeto

## COMO RODAR O APP
**Requisito:** [Node.js](https://nodejs.org) 18 ou superior. O app tem duas partes independentes, cada uma em seu próprio terminal, e **os dois ficam abertos durante o uso**.

### 1. Servidor (API)
```bash
cd server
npm install      # só na primeira vez
npm start        # API em http://localhost:3001
```

### 2. Cliente (interface)
```bash
cd client
npm install      # só na primeira vez
npm run dev      # app em http://localhost:5173
```

Abra <http://localhost:5173> no navegador. A ordem de início não importa, mas, com o servidor parado, a interface mostra "Servidor indisponível".

## Estrutura
### /Server
- **index.js:** API REST (Express). Latência de 400 ms para visualização de spinners etc
- **db.json:** "Banco de dados": { books: [], quotes: [] }

### /Client
- **client/src/main.jsx:** providers + rotas
- **client/src/api.js:** chamadas à API e hook useLoad
- **client/src/context.jsx:** avisos (toasts) e abas abertas
- **client/src/utils.js:** formatação de autores/páginas, validação de ISBN
- **client/src/components/:** ui.jsx (Card, Button, Field…), Navbar, BookTabs, BookForm, QuoteForm, QuoteCard
- **client/src/pages/:** Home, Books, Book, NotFound

