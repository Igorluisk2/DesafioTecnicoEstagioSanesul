# WebGeoApp Sanesul

Aplicação web desenvolvida para o desafio técnico de estágio em T.I. da Sanesul - Campo Grande, com foco em visualização e manipulação de dados geoespaciais em mapa interativo.

## Objetivo

Atender aos requisitos do desafio por meio de uma solução simples, funcional e fácil de executar, sem dependência de back-end.

## Funcionalidades implementadas

- Importação de arquivos `.json` e `.geojson`
- Visualização de geometrias em mapa interativo
- Operações de CRUD diretamente no mapa
  - **Create**: criação de pontos, linhas, polígonos e retângulos
  - **Read**: visualização de elementos e propriedades
  - **Update**: edição de geometrias desenhadas
  - **Delete**: remoção de elementos desenhados
- Exibição de propriedades e coordenadas ao clicar em um elemento
- Exportação dos elementos criados/editados em formato GeoJSON
- Inclusão de dois pontos representando unidades da Sanesul em Campo Grande/MS
- Interface com painel lateral para melhorar a usabilidade

## Tecnologias utilizadas

- **HTML5**
- **CSS3**
- **JavaScript (Vanilla JS)**
- **Leaflet** para renderização do mapa
- **Leaflet.draw** para operações de criação, edição e exclusão
- **OpenStreetMap** como base cartográfica

## Estrutura do projeto

```text
sanesul-geoapp/
├── index.html
├── style.css
├── script.js
├── README.md
└── dados/
    └── exemplo.geojson
```

## Como executar

### Opção 1 — execução simples

1. Baixe ou clone o repositório.
2. Abra a pasta do projeto.
3. Execute o arquivo `index.html` em um navegador moderno.

### Opção 2 — execução com servidor local

Caso o navegador restrinja leitura local de arquivos, você pode subir um servidor simples.

Com Python:

```bash
python -m http.server 5500
```

Depois, abra no navegador:

```text
http://localhost:5500
```

## Como testar

1. Abra o projeto.
2. Clique em **Importar JSON / GeoJSON**.
3. Selecione o arquivo `dados/exemplo.geojson`.
4. Clique nos elementos do mapa para visualizar as propriedades.
5. Use a barra de desenho do Leaflet para criar novos elementos.
6. Edite ou exclua os elementos com os controles do mapa.
7. Clique em **Exportar GeoJSON** para baixar os elementos criados.

## Decisões técnicas

### 1. Solução 100% front-end

Escolhi uma arquitetura somente com front-end pois:

- o desafio não exige persistência em banco de dados;
- reduz o tempo de configuração;
- facilita a avaliação;
- permite foco total nos requisitos principais do teste.

### 2. Uso do Leaflet

O Leaflet foi escolhido por ser uma biblioteca leve, estável, amplamente utilizada e muito adequada para aplicações de geoprocessamento com GeoJSON.

### 3. Uso do Leaflet.draw

O plugin Leaflet.draw resolve de forma objetiva as operações de CRUD visual no mapa, o que torna a implementação mais limpa e confiável.

### 4. Separação em camadas

A aplicação foi organizada em três grupos de camadas:

- **camadas importadas**;
- **camadas desenhadas pelo usuário**;
- **pontos da Sanesul**.

Essa separação facilita manutenção, leitura do código e futuras evoluções.

## Sobre os pontos da Sanesul

O projeto inclui dois marcadores em Campo Grande/MS para atender ao requisito adicional do desafio. Antes da entrega final, é recomendável validar manualmente as coordenadas usadas no mapa, caso você queira deixar essa parte ainda mais precisa.

## Possíveis melhorias futuras

- edição textual das propriedades em formulário lateral;
- persistência local com `localStorage`;
- filtros por tipo de geometria;
- suporte a múltiplas importações simultâneas;
- destaque visual para a camada selecionada.

## Autor

Igor Luís Teixeira Lage

- github: https://github.com/Igorluisk2
- Linkedin: https://linkedin.com/in/igorluisk2
- email: igorluis_k2@hotmailcom
- insta: https://www.instagram.com/igorluisk2/
