# Contribuir

Contribuições da comunidade são bem-vindas: correções de sintaxe, snippets, documentação e testes.

## Ambiente

1. Faça um fork e clone sua cópia do repositório.
2. Instale Node.js 22 ou superior.
3. Execute `npm ci` e `npm test`.
4. Abra o projeto no VS Code e pressione F5 para testar em um Extension Development Host.

No Windows, use `npm.cmd` se o PowerShell bloquear `npm.ps1`.

## Enviar uma melhoria

- Crie uma branch com uma alteração focada.
- Para corrigir destaque de sintaxe, inclua um exemplo mínimo e uma regressão em `test/grammar.test.cjs`.
- Use o lexer, o parser e os exemplos do [Kof4j](https://github.com/KofLang/Kof4j) como referência da linguagem.
- Preserve os créditos e a codificação UTF-8 dos arquivos.
- Execute `npm test` e `npm run package` antes de abrir o pull request.
- Explique o problema, a mudança e como ela foi validada.

Para relatar um problema, abra uma issue com a versão do VS Code, a versão da extensão e um exemplo reproduzível.

## Licença

As contribuições ao projeto seguem GPL-3.0-only. Consulte LICENSE e NOTICE para os termos e a origem da gramática.
