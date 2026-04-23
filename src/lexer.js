// =============================================
// SOULSCODE - Analizador Léxico
// =============================================

class Lexer {
    constructor(input) {
        this.input = input;
        this.pos = 0;
        this.line = 1;
        this.column = 1;
        this.tokens = [];
        this.errors = [];
    }

    tokenize() {
        while (this.pos < this.input.length) {
            this.skipWhitespaceAndComments();
            if (this.pos >= this.input.length) break;

            let char = this.input[this.pos];

            if (this.isLetter(char)) {
                this.readWord();
            } else if (this.isDigit(char)) {
                this.readNumber();
            } else if (char === '"') {
                this.readString();
            } else if (this.isOperatorOrSymbol(char)) {
                this.readOperatorOrSymbol();
            } else {
                this.errors.push({
                    type: 'Error Léxico',
                    value: char,
                    line: this.line,
                    column: this.column,
                    description: `Carácter no reconocido: '${char}'`
                });
                this.pos++;
                this.column++;
            }
        }
        return { tokens: this.tokens, errors: this.errors };
    }

    skipWhitespaceAndComments() {
        while (this.pos < this.input.length) {
            let char = this.input[this.pos];
            if (char === ' ' || char === '\t' || char === '\r') {
                this.pos++;
                this.column++;
            } else if (char === '\n') {
                this.pos++;
                this.line++;
                this.column = 1;
            } else if (this.input[this.pos] === '/' && this.input[this.pos + 1] === '/') {
                while (this.pos < this.input.length && this.input[this.pos] !== '\n') {
                    this.pos++;
                }
            } else {
                break;
            }
        }
    }

    readWord() {
        let start = this.pos;
        let startColumn = this.column;

        while (this.pos < this.input.length && (this.isLetter(this.input[this.pos]) || this.isDigit(this.input[this.pos]) || this.input[this.pos] === '_')) {
            this.pos++;
            this.column++;
        }

        let word = this.input.slice(start, this.pos);

        if (TOKENS.RESERVED[word]) {
            this.tokens.push({ type: TOKENS.RESERVED[word], value: word, line: this.line, column: startColumn });
        } else {
            this.tokens.push({ type: 'IDENTIFIER', value: word, line: this.line, column: startColumn });
        }
    }

    readNumber() {
        let start = this.pos;
        let startColumn = this.column;

        while (this.pos < this.input.length && this.isDigit(this.input[this.pos])) {
            this.pos++;
            this.column++;
        }

        this.tokens.push({ type: 'NUMBER', value: this.input.slice(start, this.pos), line: this.line, column: startColumn });
    }

    readString() {
        let startColumn = this.column;
        this.pos++;
        this.column++;
        let str = '';

        while (this.pos < this.input.length && this.input[this.pos] !== '"') {
            if (this.input[this.pos] === '\n') {
                this.errors.push({ type: 'Error Léxico', value: str, line: this.line, column: startColumn, description: 'Cadena de texto no cerrada' });
                return;
            }
            str += this.input[this.pos];
            this.pos++;
            this.column++;
        }

        if (this.pos >= this.input.length) {
            this.errors.push({ type: 'Error Léxico', value: str, line: this.line, column: startColumn, description: 'Cadena de texto no cerrada' });
            return;
        }

        this.pos++;
        this.column++;
        this.tokens.push({ type: 'STRING_VALUE', value: str, line: this.line, column: startColumn });
    }

    readOperatorOrSymbol() {
        let startColumn = this.column;

        // Dos caracteres primero
        let twoChar = this.input.slice(this.pos, this.pos + 2);
        if (TOKENS.COMPARISON[twoChar]) {
            this.tokens.push({ type: TOKENS.COMPARISON[twoChar], value: twoChar, line: this.line, column: startColumn });
            this.pos += 2;
            this.column += 2;
            return;
        }

        let char = this.input[this.pos];

        if (char === '>') {
            this.tokens.push({ type: 'GREATER_THAN', value: '>', line: this.line, column: startColumn });
        } else if (char === '<') {
            this.tokens.push({ type: 'LESS_THAN', value: '<', line: this.line, column: startColumn });
        } else if (char === '=' && this.input[this.pos + 1] !== '=') {
            this.tokens.push({ type: 'ASSIGN', value: '=', line: this.line, column: startColumn });
        } else if (TOKENS.ARITHMETIC[char]) {
            this.tokens.push({ type: TOKENS.ARITHMETIC[char], value: char, line: this.line, column: startColumn });
        } else if (TOKENS.SYMBOLS[char]) {
            this.tokens.push({ type: TOKENS.SYMBOLS[char], value: char, line: this.line, column: startColumn });
        } else {
            this.errors.push({ type: 'Error Léxico', value: char, line: this.line, column: startColumn, description: `Símbolo no reconocido: '${char}'` });
        }

        this.pos++;
        this.column++;
    }

    isLetter(char) { return /[a-zA-Z_]/.test(char); }
    isDigit(char) { return /[0-9]/.test(char); }
    isOperatorOrSymbol(char) { return /[+\-*\/=<>!();{}]/.test(char); }
}