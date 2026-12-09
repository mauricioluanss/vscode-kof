# Kof — Community Language Support

Suporte de edição para Kof e KofScript, independente do repositório do compilador.

## Recursos

- Reconhecimento de arquivos `.kf`, `.kof` e `.ks` com o modo **Kof**.
- Destaque TextMate para declarações, funções, parâmetros, campos, propriedades, tipos, comentários, strings, números, operadores, anotações e blocos `expr`.
- Comentários de linha/bloco, pares de delimitadores, aspas e indentação de blocos.
- Snippets: `main`, `function`, `function-after`, `record`, `foreach`, `if`, `while`, `try`, `test`, `println`.
- Funciona em workspaces virtuais e sem confiança; não executa código Kof.

Esta versão fornece suporte lexical de edição. Diagnósticos do compilador, navegação semântica, formatação, execução e depuração de programas Kof exigem uma integração futura. Arquivos `.ptkf` não são associados: PortuKof possui um vocabulário próprio.

## Instalar

Instale pelo [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=kof-community.kof-language) ou pesquise **Kof Community** na aba de extensões do VS Code.

Também é possível instalar pelo terminal:

```powershell
code --install-extension kof-community.kof-language
```

Abra um arquivo `.kf`, `.kof` ou `.ks` e confira **Kof** no seletor de linguagem da barra inferior.

Para testar um pacote local, use **Extensions: Install from VSIX...** e selecione o `.vsix` gerado em `dist/`.

## Desenvolver e testar

Requer Node.js 22 ou superior e npm. O editor não precisa de Node instalado para usar a extensão.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run package
```

Abra esta pasta no VS Code e pressione **F5** para abrir um Extension Development Host com o arquivo de demonstração. A configuração está em `.vscode/launch.json`.

No macOS/Linux, use `npm` no lugar de `npm.cmd`. No Windows, `npm.cmd` também funciona quando o PowerShell bloqueia scripts `.ps1`.

Os testes usam `vscode-textmate` e `vscode-oniguruma`, verificam os tokens da gramática, os arquivos de exemplo e as contribuições/configurações da extensão. Não precisam de uma cópia de Kof4j.

## Estrutura

- `syntaxes/kof.tmLanguage.json`: gramática.
- `language-configuration.json`: comportamento de edição.
- `snippets/kof.code-snippets`: snippets.
- `test/`: regressões e exemplos.
- `dist/`: pacote VSIX gerado.

## Contribuir

Esta extensão é um projeto comunitário. Sugestões, correções e pull requests são bem-vindos. Veja [CONTRIBUTING.md](CONTRIBUTING.md) para preparar o ambiente e executar os testes.

## Licença

GPL-3.0-only. A origem da gramática está registrada em `NOTICE` e a licença completa está em `LICENSE`.

Documentação de referência: [gramáticas TextMate no VS Code](https://code.visualstudio.com/api/language-extensions/syntax-highlight-guide) e [empacotamento VSIX](https://code.visualstudio.com/api/working-with-extensions/publishing-extension).

Desenvolvido por [Mauricio Luan](https://github.com/mauricioluanss) para a comunidade Kof.
