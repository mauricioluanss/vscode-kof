# Kof Language para VS Code

Suporte de edi??o para Kof e KofScript, independente do reposit?rio do compilador.

## Recursos

- Reconhecimento de arquivos `.kf`, `.kof` e `.ks` com o modo **Kof**.
- Destaque TextMate para declara??es, fun??es, tipos, coment?rios, strings, n?meros, operadores, anota??es e blocos `expr`.
- Coment?rios de linha/bloco, pares de delimitadores, aspas e indenta??o de blocos.
- Snippets: `main`, `function`, `function-after`, `record`, `foreach`, `if`, `while`, `try`, `test`, `println`.
- Funciona em workspaces virtuais e sem confian?a; n?o executa c?digo Kof.

Esta vers?o fornece suporte lexical de edi??o. Diagn?sticos do compilador, navega??o sem?ntica, formata??o, execu??o e depura??o de programas Kof exigem uma integra??o futura. Arquivos `.ptkf` n?o s?o associados: PortuKof possui um vocabul?rio pr?prio.

## Instalar

No VS Code, abra **Extensions: Install from VSIX...** pela paleta de comandos e selecione `dist/kof-language-0.1.0.vsix`. Abra um arquivo Kof e confira **Kof** no seletor de linguagem da barra inferior. Se j? houver uma associa??o manual diferente para a extens?o do arquivo, altere-a para Kof.

Tamb?m ? poss?vel instalar pelo terminal:

```powershell
code --install-extension .\dist\kof-language-0.1.0.vsix
```

## Desenvolver e testar

Requer Node.js 22 ou superior e npm. O editor n?o precisa de Node instalado para usar a extens?o.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run package
```

Abra esta pasta no VS Code e pressione **F5** para abrir um Extension Development Host com o arquivo de demonstra??o. A configura??o est? em `.vscode/launch.json`.

No macOS/Linux, use `npm` no lugar de `npm.cmd`. No Windows, `npm.cmd` tamb?m funciona quando o PowerShell bloqueia scripts `.ps1`.

Os testes usam `vscode-textmate` e `vscode-oniguruma`, verificam os tokens da gram?tica, os arquivos de exemplo e as contribui??es/configura??es da extens?o. N?o precisam de uma c?pia de Kof4j.

## Estrutura

- `syntaxes/kof.tmLanguage.json`: gram?tica.
- `language-configuration.json`: comportamento de edi??o.
- `snippets/kof.code-snippets`: snippets.
- `test/`: regress?es e exemplos.
- `dist/`: pacote VSIX gerado.

## Publica??o e licen?a

`luan-local` ? o publisher local utilizado no VSIX. A extens?o n?o foi publicada. Para publicar, configure um publisher pr?prio no manifesto e os metadados do reposit?rio.

GPL-3.0-only. A origem da gram?tica est? registrada em `NOTICE` e a licen?a completa est? em `LICENSE`.

Documenta??o de refer?ncia: [gram?ticas TextMate no VS Code](https://code.visualstudio.com/api/language-extensions/syntax-highlight-guide) e [empacotamento VSIX](https://code.visualstudio.com/api/working-with-extensions/publishing-extension).
