// =============================================
// SOULSCODE - Manejo de Errores
// =============================================

class ErrorHandler {
    constructor() {
        this.lexicalErrors = [];
        this.syntaxErrors = [];
    }

    // Agregar error léxico
    addLexicalError(error) {
        this.lexicalErrors.push({
            type: 'Léxico',
            value: error.value || '',
            line: error.line || '?',
            column: error.column || '?',
            description: error.description || 'Error desconocido'
        });
    }

    // Agregar error sintáctico
    addSyntaxError(error) {
        this.syntaxErrors.push({
            type: 'Sintáctico',
            expected: error.expected || '',
            found: error.found || '',
            line: error.line || '?',
            column: error.column || '?',
            description: error.description || 'Error desconocido'
        });
    }

    // Procesar errores del lexer
    processLexerErrors(errors) {
        errors.forEach(error => this.addLexicalError(error));
    }

    // Procesar errores del parser
    processParserErrors(errors) {
        errors.forEach(error => this.addSyntaxError(error));
    }

    // Obtener todos los errores juntos
    getAllErrors() {
        return [
            ...this.lexicalErrors.map(e => ({ ...e, category: 'Léxico' })),
            ...this.syntaxErrors.map(e => ({ ...e, category: 'Sintáctico' }))
        ];
    }

    // Verificar si hay errores
    hasErrors() {
        return this.lexicalErrors.length > 0 || this.syntaxErrors.length > 0;
    }

    // Limpiar todos los errores
    clear() {
        this.lexicalErrors = [];
        this.syntaxErrors = [];
    }

    // Formatear errores para mostrar en tabla HTML
    formatForTable() {
        let rows = '';

        this.lexicalErrors.forEach((error, index) => {
            rows += `
                <tr class="error-row">
                    <td>${index + 1}</td>
                    <td><span class="badge lexical">Léxico</span></td>
                    <td>${error.value}</td>
                    <td>${error.line}</td>
                    <td>${error.column}</td>
                    <td>${error.description}</td>
                </tr>
            `;
        });

        this.syntaxErrors.forEach((error, index) => {
            rows += `
                <tr class="error-row">
                    <td>${this.lexicalErrors.length + index + 1}</td>
                    <td><span class="badge syntax">Sintáctico</span></td>
                    <td>${error.found}</td>
                    <td>${error.line}</td>
                    <td>${error.column}</td>
                    <td>${error.description}</td>
                </tr>
            `;
        });

        return rows;
    }

    // Formatear tabla de símbolos para HTML
    formatSymbolTable(tokens) {
        let rows = '';
        let identifiers = tokens.filter(t => 
            t.type === 'IDENTIFIER' || 
            t.type === 'NUMBER' || 
            t.type === 'STRING_VALUE'
        );

        identifiers.forEach((token, index) => {
            rows += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${token.value}</td>
                    <td>${token.type}</td>
                    <td>${token.line}</td>
                    <td>${token.column}</td>
                </tr>
            `;
        });

        return rows;
    }
}