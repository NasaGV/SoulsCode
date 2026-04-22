// SOULSCODE - Definición de Tokens

const TOKENS = {
    // Palabras reservadas
    RESERVED: {
        'lordran'     : 'PROGRAM_START',
        'ashen'       : 'PROGRAM_END',
        'elden'       : 'IF',
        'forsaken'    : 'ELSE',
        'malenia'     : 'WHILE',
        'miquella'    : 'FOR',
        'remembrance' : 'FUNCTION',
        'rebirth'     : 'RETURN',
        'rune'        : 'INT',
        'inscription' : 'STRING',
        'patches'     : 'BOOL',
        'lit'         : 'TRUE',
        'hollow'      : 'FALSE',
        'sif'         : 'PRINT',
        'estus'       : 'VAR'
    },

    // Operadores aritméticos
    ARITHMETIC: {
        '+' : 'PLUS',
        '-' : 'MINUS',
        '*' : 'MULTIPLY',
        '/' : 'DIVIDE'
    },

    // Operadores de comparación
    COMPARISON: {
        '==' : 'EQUAL',
        '!=' : 'NOT_EQUAL',
        '<'  : 'LESS_THAN',
        '>'  : 'GREATER_THAN',
        '<=' : 'LESS_EQUAL',
        '>=' : 'GREATER_EQUAL'
    },

    // Operadores de asignación
    ASSIGNMENT: {
        '=' : 'ASSIGN'
    },

    // Símbolos
    SYMBOLS: {
        '(' : 'LPAREN',
        ')' : 'RPAREN',
        '{' : 'LBRACE',
        '}' : 'RBRACE',
        ';' : 'SEMICOLON'
    }
};