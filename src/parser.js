// =============================================
// SOULSCODE - Analizador Sintáctico
// =============================================

class Parser {
    constructor(tokens) {
        this.tokens = tokens;
        this.pos = 0;
        this.errors = [];
        this.tree = [];
    }

    // Token actual
    current() {
        return this.tokens[this.pos];
    }

    // Ver el siguiente token sin consumirlo
    peek() {
        return this.tokens[this.pos + 1];
    }

    // Consumir token esperado
    expect(type) {
        let token = this.current();
        if (token && token.type === type) {
            this.pos++;
            return token;
        } else {
            this.errors.push({
                type: 'Error Sintáctico',
                expected: type,
                found: token ? token.value : 'fin de archivo',
                line: token ? token.line : '?',
                column: token ? token.column : '?',
                description: `Se esperaba '${type}' pero se encontró '${token ? token.value : 'fin de archivo'}'`
            });
            return null;
        }
    }

    // Función principal
    parse() {
        let tree = this.parseProgram();
        return { tree, errors: this.errors };
    }

    // Programa completo
    // lordran { ... } ashen
    parseProgram() {
        let node = { type: 'PROGRAM', children: [] };

        this.expect('PROGRAM_START');
        this.expect('LBRACE');

        while (this.current() && this.current().type !== 'RBRACE') {
            let stmt = this.parseStatement();
            if (stmt) node.children.push(stmt);
        }

        this.expect('RBRACE');
        this.expect('PROGRAM_END');

        return node;
    }

    // Instrucciones
    parseStatement() {
        let token = this.current();
        if (!token) return null;

        switch (token.type) {
            case 'VAR':
                return this.parseDeclaration();
            case 'IF':
                return this.parseIf();
            case 'WHILE':
                return this.parseWhile();
            case 'FOR':
                return this.parseFor();
            case 'FUNCTION':
                return this.parseFunction();
            case 'RETURN':
                return this.parseReturn();
            case 'PRINT':
                return this.parsePrint();
            case 'IDENTIFIER':
                return this.parseAssignment();
            default:
                this.errors.push({
                    type: 'Error Sintáctico',
                    found: token.value,
                    line: token.line,
                    column: token.column,
                    description: `Instrucción no reconocida: '${token.value}'`
                });
                this.pos++;
                return null;
        }
    }

    // Declaración de variable
    // estus rune nombre = valor;
    parseDeclaration() {
        let node = { type: 'DECLARATION', children: [] };

        node.children.push({ type: 'VAR', value: this.current().value });
        this.pos++;

        // Tipo de dato
        let typeToken = this.current();
        if (typeToken && (typeToken.type === 'INT' || typeToken.type === 'STRING' || typeToken.type === 'BOOL')) {
            node.children.push({ type: 'TYPE', value: typeToken.value });
            this.pos++;
        } else {
            this.errors.push({
                type: 'Error Sintáctico',
                found: typeToken ? typeToken.value : 'fin de archivo',
                line: typeToken ? typeToken.line : '?',
                column: typeToken ? typeToken.column : '?',
                description: `Se esperaba un tipo de dato (rune, inscription, patches)`
            });
        }

        // Nombre de variable
        let nameToken = this.expect('IDENTIFIER');
        if (nameToken) node.children.push({ type: 'IDENTIFIER', value: nameToken.value });

        // Asignación opcional
        if (this.current() && this.current().type === 'ASSIGN') {
            this.pos++;
            let expr = this.parseExpression();
            if (expr) node.children.push(expr);
        }

        this.expect('SEMICOLON');
        return node;
    }

    // Condicional
    // elden (condicion) { ... } forsaken { ... }
    parseIf() {
        let node = { type: 'IF', children: [] };

        this.pos++; // consumir 'elden'
        this.expect('LPAREN');
        let condition = this.parseExpression();
        if (condition) node.children.push({ type: 'CONDITION', children: [condition] });
        this.expect('RPAREN');
        this.expect('LBRACE');

        while (this.current() && this.current().type !== 'RBRACE') {
            let stmt = this.parseStatement();
            if (stmt) node.children.push(stmt);
        }

        this.expect('RBRACE');

        // forsaken (else) opcional
        if (this.current() && this.current().type === 'ELSE') {
            this.pos++;
            this.expect('LBRACE');
            let elseNode = { type: 'ELSE', children: [] };

            while (this.current() && this.current().type !== 'RBRACE') {
                let stmt = this.parseStatement();
                if (stmt) elseNode.children.push(stmt);
            }

            this.expect('RBRACE');
            node.children.push(elseNode);
        }

        return node;
    }

    // Ciclo while
    // malenia (condicion) { ... }
    parseWhile() {
        let node = { type: 'WHILE', children: [] };

        this.pos++; // consumir 'malenia'
        this.expect('LPAREN');
        let condition = this.parseExpression();
        if (condition) node.children.push({ type: 'CONDITION', children: [condition] });
        this.expect('RPAREN');
        this.expect('LBRACE');

        while (this.current() && this.current().type !== 'RBRACE') {
            let stmt = this.parseStatement();
            if (stmt) node.children.push(stmt);
        }

        this.expect('RBRACE');
        return node;
    }

    // Ciclo for
    // miquella (init; condicion; incremento) { ... }
    parseFor() {
        let node = { type: 'FOR', children: [] };

        this.pos++; // consumir 'miquella'
        this.expect('LPAREN');

        // Inicialización
        let init = this.parseDeclaration();
        if (init) node.children.push({ type: 'INIT', children: [init] });

        // Condición
        let condition = this.parseExpression();
        if (condition) node.children.push({ type: 'CONDITION', children: [condition] });
        this.expect('SEMICOLON');

        // Incremento
        let increment = this.parseAssignment();
        if (increment) node.children.push({ type: 'INCREMENT', children: [increment] });

        this.expect('RPAREN');
        this.expect('LBRACE');

        while (this.current() && this.current().type !== 'RBRACE') {
            let stmt = this.parseStatement();
            if (stmt) node.children.push(stmt);
        }

        this.expect('RBRACE');
        return node;
    }

    // Función
    // remembrance nombre(params) { ... }
    parseFunction() {
        let node = { type: 'FUNCTION', children: [] };

        this.pos++; // consumir 'remembrance'
        let nameToken = this.expect('IDENTIFIER');
        if (nameToken) node.children.push({ type: 'NAME', value: nameToken.value });

        this.expect('LPAREN');
        // Parámetros opcionales
        while (this.current() && this.current().type !== 'RPAREN') {
            let param = this.current();
            node.children.push({ type: 'PARAM', value: param.value });
            this.pos++;
            if (this.current() && this.current().type === 'SEMICOLON') this.pos++;
        }
        this.expect('RPAREN');
        this.expect('LBRACE');

        while (this.current() && this.current().type !== 'RBRACE') {
            let stmt = this.parseStatement();
            if (stmt) node.children.push(stmt);
        }

        this.expect('RBRACE');
        return node;
    }

    // Return
    // rebirth valor;
    parseReturn() {
        let node = { type: 'RETURN', children: [] };
        this.pos++; // consumir 'rebirth'
        let expr = this.parseExpression();
        if (expr) node.children.push(expr);
        this.expect('SEMICOLON');
        return node;
    }

    // Print
    // sif(valor);
    parsePrint() {
        let node = { type: 'PRINT', children: [] };
        this.pos++; // consumir 'sif'
        this.expect('LPAREN');
        let expr = this.parseExpression();
        if (expr) node.children.push(expr);
        this.expect('RPAREN');
        this.expect('SEMICOLON');
        return node;
    }

    // Asignación
    // nombre = valor;
    parseAssignment() {
        let node = { type: 'ASSIGNMENT', children: [] };
        let nameToken = this.expect('IDENTIFIER');
        if (nameToken) node.children.push({ type: 'IDENTIFIER', value: nameToken.value });
        this.expect('ASSIGN');
        let expr = this.parseExpression();
        if (expr) node.children.push(expr);
        this.expect('SEMICOLON');
        return node;
    }

    // Expresiones
    parseExpression() {
        return this.parseComparison();
    }

    parseComparison() {
        let left = this.parseAddSub();

        while (this.current() && ['EQUAL','NOT_EQUAL','LESS_THAN','GREATER_THAN','LESS_EQUAL','GREATER_EQUAL'].includes(this.current().type)) {
            let op = this.current();
            this.pos++;
            let right = this.parseAddSub();
            left = { type: 'COMPARISON', operator: op.value, left, right };
        }

        return left;
    }

    parseAddSub() {
        let left = this.parseMulDiv();

        while (this.current() && (this.current().type === 'PLUS' || this.current().type === 'MINUS')) {
            let op = this.current();
            this.pos++;
            let right = this.parseMulDiv();
            left = { type: 'BINARY_OP', operator: op.value, left, right };
        }

        return left;
    }

    parseMulDiv() {
        let left = this.parsePrimary();

        while (this.current() && (this.current().type === 'MULTIPLY' || this.current().type === 'DIVIDE')) {
            let op = this.current();
            this.pos++;
            let right = this.parsePrimary();
            left = { type: 'BINARY_OP', operator: op.value, left, right };
        }

        return left;
    }

    parsePrimary() {
        let token = this.current();
        if (!token) return null;

        if (token.type === 'NUMBER') {
            this.pos++;
            return { type: 'NUMBER', value: token.value };
        }

        if (token.type === 'STRING_VALUE') {
            this.pos++;
            return { type: 'STRING_VALUE', value: token.value };
        }

        if (token.type === 'TRUE' || token.type === 'FALSE') {
            this.pos++;
            return { type: 'BOOLEAN', value: token.value };
        }

        if (token.type === 'IDENTIFIER') {
            this.pos++;
            return { type: 'IDENTIFIER', value: token.value };
        }

        if (token.type === 'LPAREN') {
            this.pos++;
            let expr = this.parseExpression();
            this.expect('RPAREN');
            return expr;
        }

        return null;
    }
}