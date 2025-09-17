import * as vscode from 'vscode';
import { registerXmlDocSnippet } from './xmlDocSnippetProvider';

export function activate(context: vscode.ExtensionContext) {
    console.log('Congratulations, your extension "bestpracticesuggestions" is now active!');

    const diagnosticCollection = vscode.languages.createDiagnosticCollection('bestPracticeDiagnostics');
    registerXmlDocSnippet(context); // Register XML doc snippet provider
    context.subscriptions.push(diagnosticCollection);

    const tips: Record<string, string[]> = {
        typescript: ['Use strict typing', 'Avoid any', 'Prefer interfaces over types'],
        python: ['Use virtual environments', 'Follow PEP8', 'Avoid global variables'],
        javascript: ['Use const/let instead of var', 'Avoid nested callbacks', 'Use arrow functions'],
        csharp: [
            'Use PascalCase for class names',
            'Avoid magic numbers',
            'Use async/await for I/O operations',
            'Avoid public fields — use properties',
            'Add XML documentation for public APIs',
            'Avoid empty catch blocks',
            'Remove unused using directives',
            'Avoid deeply nested logic'
        ]
    };

    const disposable = vscode.commands.registerCommand('bestpracticesuggestions.helloWorld', () => {
        vscode.window.showInformationMessage('Hello World from BestPracticeSuggestions!');
    });
    context.subscriptions.push(disposable);

    vscode.workspace.onDidSaveTextDocument((document) => {
        const diagnostics: vscode.Diagnostic[] = [];

        const lang = document.languageId;
        const suggestions = tips[lang];
        if (suggestions) {
            const randomTip = suggestions[Math.floor(Math.random() * suggestions.length)];
            vscode.window.showInformationMessage(`💡 Tip: ${randomTip}`);
        }

        if (lang !== 'csharp') {
            return;
        }

        const text = document.getText();
        const lines = text.split('\n');

        let nestingLevel = 0;

        lines.forEach((line, index) => {
            const trimmed = line.trim();

            // Class name check
            const classMatch = line.match(/\bclass\s+([a-z][a-zA-Z0-9]*)\b/);
            if (classMatch) {
                const range = new vscode.Range(index, line.indexOf(classMatch[1]), index, line.indexOf(classMatch[1]) + classMatch[1].length);
                diagnostics.push(new vscode.Diagnostic(
                    range,
                    `Class name "${classMatch[1]}" should use PascalCase.`,
                    vscode.DiagnosticSeverity.Warning
                ));
            }

            // Method name check
            const methodMatch = line.match(/\bvoid\s+([a-z][a-zA-Z0-9]*)\s*\(/);
            if (methodMatch) {
                const range = new vscode.Range(index, line.indexOf(methodMatch[1]), index, line.indexOf(methodMatch[1]) + methodMatch[1].length);
                diagnostics.push(new vscode.Diagnostic(
                    range,
                    `Method name "${methodMatch[1]}" should use PascalCase.`,
                    vscode.DiagnosticSeverity.Warning
                ));
            }

            // Magic number check
            const magicNumberMatch = line.match(/\b(?!0\b)(?!1\b)\d+\b/);
            if (magicNumberMatch && !line.includes('const')) {
                const range = new vscode.Range(index, line.indexOf(magicNumberMatch[0]), index, line.indexOf(magicNumberMatch[0]) + magicNumberMatch[0].length);
                diagnostics.push(new vscode.Diagnostic(
                    range,
                    `Avoid using magic number "${magicNumberMatch[0]}". Consider defining a named constant.`,
                    vscode.DiagnosticSeverity.Warning
                ));
            }

            // Public field check
            const publicFieldMatch = line.match(/\bpublic\s+(string|int|float|double|bool)\s+\w+\s*;/);
            if (publicFieldMatch) {
                const range = new vscode.Range(index, 0, index, line.length);
                diagnostics.push(new vscode.Diagnostic(
                    range,
                    `Consider using properties or private fields instead of public field "${publicFieldMatch[0]}".`,
                    vscode.DiagnosticSeverity.Information
                ));
            }

            // Empty catch block
            if (trimmed.match(/^catch\s*\(\s*\w*\s*\)\s*{\s*}$/)) {
                const range = new vscode.Range(index, 0, index, line.length);
                diagnostics.push(new vscode.Diagnostic(
                    range,
                    `Avoid empty catch blocks. Always log or handle the exception.`,
                    vscode.DiagnosticSeverity.Warning
                ));
            }

            // Missing XML documentation
            if (trimmed.match(/^public\s+(class|void|int|string|bool|float|double)/) && (index === 0 || !lines[index - 1].trim().startsWith('///'))) {
                const range = new vscode.Range(index, 0, index, line.length);
                diagnostics.push(new vscode.Diagnostic(
                    range,
                    `Consider adding XML documentation comments for public API.`,
                    vscode.DiagnosticSeverity.Information
                ));
            }

            // Unused using directive
            if (trimmed.startsWith('using') && trimmed.includes('System.') && !text.includes(trimmed.split(' ')[1].replace(';', ''))) {
                const range = new vscode.Range(index, 0, index, line.length);
                diagnostics.push(new vscode.Diagnostic(
                    range,
                    `This using directive may be unused.`,
                    vscode.DiagnosticSeverity.Hint
                ));
            }

            // Deep nesting detection (basic)
            if (trimmed.includes('{')) { nestingLevel++; }
            if (trimmed.includes('}')) { nestingLevel--; }
            if (nestingLevel > 3) {
                const range = new vscode.Range(index, 0, index, line.length);
                diagnostics.push(new vscode.Diagnostic(
                    range,
                    `Avoid deeply nested logic. Consider refactoring.`,
                    vscode.DiagnosticSeverity.Information
                ));
            }
        });

        diagnosticCollection.set(document.uri, diagnostics);
    });
}

