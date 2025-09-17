// xmlDocSnippetProvider.ts
import * as vscode from 'vscode';

export function registerXmlDocSnippet(context: vscode.ExtensionContext) {
    const xmlDocProvider = vscode.languages.registerCompletionItemProvider('csharp', {
        provideCompletionItems(document, position) {
            const linePrefix = document.lineAt(position).text.substr(0, position.character);
            if (!linePrefix.trim().startsWith('///')) {
                return undefined;
            }

            const snippet = new vscode.CompletionItem('xml-doc', vscode.CompletionItemKind.Snippet);
            snippet.insertText = new vscode.SnippetString(
                '/// <summary>\n' +
                '/// ${1:Summary of the method}\n' +
                '/// </summary>\n' +
                '/// <param name="${2:param}">${3:Description}</param>\n' +
                '/// <returns>${4:Return value}</returns>'
            );
            snippet.detail = 'Insert XML documentation template';
            snippet.documentation = 'Generates a standard XML documentation block for public APIs.';

            return [snippet];
        }
    }, '/'); // Trigger when user types "/"

    context.subscriptions.push(xmlDocProvider);
}