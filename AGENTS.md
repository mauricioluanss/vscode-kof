# Orientações para agentes de IA

Estas orientações valem para este repositório. Leia também README.md e CONTRIBUTING.md antes de alterar o projeto.

## Escopo

Esta é uma extensão independente e declarativa para Kof e KofScript. O VS Code consome a gramática TextMate, a configuração de edição e os snippets. JavaScript e dependências npm são usados para testes e empacotamento.

- `syntaxes/kof.tmLanguage.json`: destaque de sintaxe.
- `language-configuration.json`: comentários, delimitadores e indentação.
- `snippets/kof.code-snippets`: snippets.
- `test/`: verificações e exemplos de regressão.
- `package.json`: identidade e contribuições da extensão.

## Gramática e linguagem

- Use o lexer, o parser, os testes e os exemplos do [Kof4j](https://github.com/KofLang/Kof4j) como referência. Não invente sintaxe por analogia com Java, Kotlin ou JavaScript.
- Prefira regras gerais por contexto. Não crie exceções para nomes de classes, funções ou variáveis de um exemplo.
- Verifique a precedência das regras: uma correção não deve invalidar outra. Preserve strings, comentários, chamadas aninhadas, operadores compostos e identificadores Unicode.
- Diferencie declarações de campos, parâmetros, variáveis locais e acessos por ponto. Inclua casos em que o novo escopo não deve ser aplicado.
- TextMate fornece destaque lexical; não tente resolver símbolos, validar tipos ou reproduzir o compilador com expressões regulares. Cores concretas dependem do tema do usuário.
- Não associe `.ptkf` à gramática Kof sem suporte ao vocabulário de PortuKof.
- Consulte uma cópia local do Kof4j apenas como referência; não a altere como parte de uma tarefa desta extensão.

## Fluxo de alteração

1. Confira o estado do Git e preserve alterações existentes.
2. Reproduza o problema com um trecho mínimo de Kof. Para corrigir a gramática, adicione uma verificação que falhe antes da correção.
3. Faça uma mudança focada, com casos positivos e negativos para evitar regressões.
4. Execute `npm test` e `npm run package` com Node.js 22 ou superior. No Windows, use `npm.cmd` se necessário.
5. Revise o diff e o conteúdo do VSIX. Informe o que mudou, quais verificações foram executadas e qualquer limitação encontrada.

Os testes devem funcionar sem uma cópia de Kof4j instalada. Ao copiar exemplos do projeto original, registre a origem em NOTICE e preserve a licença.

## Documentação e entrega

- Grave arquivos em UTF-8. Confira acentos nos arquivos e no pacote; passar texto por um terminal pode corrompê-lo antes da gravação.
- Mantenha o README curto e voltado a quem instala a extensão. Instruções de contribuição ficam em CONTRIBUTING.md; orientações para agentes ficam aqui.
- Preserve GPL-3.0-only, a origem da gramática e o crédito de autoria. O projeto aceita contribuições e não representa oficialmente o Kof.
- Não troque identificadores, publisher ou versão sem relação com a tarefa. Ao preparar uma nova versão, mantenha manifesto, lockfile, changelog e nome do pacote coerentes.
- Não declare suporte, testes aprovados ou publicação sem evidência. Gerar um VSIX não significa publicá-lo no Marketplace.
- Não publique no Marketplace nem altere as extensões instaladas do usuário sem um pedido que autorize essa ação. Nunca grave credenciais no repositório.
