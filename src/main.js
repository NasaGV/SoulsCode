
// SOULSCODE - Main

const EXAMPLE_CODE = `lordran {
    estus rune vida = 100;
    estus inscription nombre = "Tarnished";
    estus patches estado = lit;

    elden (vida > 50) {
        sif(nombre);
    } forsaken {
        sif(vida);
    }

    malenia (vida > 0) {
        vida = vida - 10;
        sif(vida);
    }
}
ashen`;

function compile() {
    const code = document.getElementById('codeEditor').value.trim();
    if (!code) {
        showResult(false, 'El editor está vacío. Escribe código SoulsCode primero.');
        return;
    }

    clearTables();

    const lexer = new Lexer(code);
    const { tokens, errors: lexerErrors } = lexer.tokenize();

    const errorHandler = new ErrorHandler();
    errorHandler.processLexerErrors(lexerErrors);

    let parseResult = null;
    if (lexerErrors.length === 0) {
        const parser = new Parser(tokens);
        parseResult = parser.parse();
        errorHandler.processParserErrors(parseResult.errors);
    }

    renderTokens(tokens);
    renderSymbols(tokens);
    renderErrors(errorHandler);

    if (parseResult && parseResult.errors.length === 0) {
        renderTree(parseResult.tree);
    }

    // Actualizar estado sidebar
    const statusBox = document.getElementById('statusBox');
    const statusText = document.getElementById('statusText');

    if (!errorHandler.hasErrors()) {
        showResult(true, '✅ Compilación exitosa. No se encontraron errores.');
        if (statusBox && statusText) {
            statusBox.className = 'status-ok';
            statusText.textContent = 'Compilación exitosa';
        }
    } else {
        const total = errorHandler.getAllErrors().length;
        showResult(false, `Se encontraron ${total} error(es). Revisa la tabla de errores.`);
        if (statusBox && statusText) {
            statusBox.className = 'status-err';
            statusText.textContent = `${total} error(es) encontrados`;
        }
    }
}

function showResult(success, message) {
    const box = document.getElementById('resultBox');
    const icon = document.getElementById('resultIcon');
    const text = document.getElementById('resultText');
    box.classList.remove('hidden', 'success', 'error');
    box.classList.add(success ? 'success' : 'error');
    icon.textContent = success ? '⚔️' : '💀';
    text.textContent = message;
}

function renderTokens(tokens) {
    const body = document.getElementById('tokensBody');
    if (tokens.length === 0) {
        body.innerHTML = '<tr><td colspan="5" class="empty">No se encontraron tokens</td></tr>';
        return;
    }
    body.innerHTML = tokens.map((token, index) => `
        <tr>
            <td>${index + 1}</td>
            <td><strong>${token.value}</strong></td>
            <td><span style="color: #c9a84c">${token.type}</span></td>
            <td>${token.line}</td>
            <td>${token.column}</td>
        </tr>
    `).join('');
}

function renderSymbols(tokens) {
    const body = document.getElementById('symbolsBody');
    const symbols = tokens.filter(t =>
        t.type === 'IDENTIFIER' ||
        t.type === 'NUMBER' ||
        t.type === 'STRING_VALUE'
    );
    if (symbols.length === 0) {
        body.innerHTML = '<tr><td colspan="5" class="empty">No se encontraron símbolos</td></tr>';
        return;
    }
    body.innerHTML = symbols.map((token, index) => `
        <tr>
            <td>${index + 1}</td>
            <td><strong>${token.value}</strong></td>
            <td><span style="color: #c9a84c">${token.type}</span></td>
            <td>${token.line}</td>
            <td>${token.column}</td>
        </tr>
    `).join('');
}

function renderErrors(errorHandler) {
    const body = document.getElementById('errorsBody');
    const allErrors = errorHandler.getAllErrors();
    if (allErrors.length === 0) {
        body.innerHTML = '<tr><td colspan="6" class="empty">✅ No se encontraron errores</td></tr>';
        return;
    }
    body.innerHTML = allErrors.map((error, index) => `
        <tr class="error-row">
            <td>${index + 1}</td>
            <td><span class="badge ${error.category === 'Léxico' ? 'lexical' : 'syntax'}">${error.category}</span></td>
            <td>${error.value || error.found || ''}</td>
            <td>${error.line}</td>
            <td>${error.column}</td>
            <td>${error.description}</td>
        </tr>
    `).join('');
}

function renderTree(tree) {
    const container = document.getElementById('treeContainer');
    container.innerHTML = '';

    function toD3(node) {
        if (!node) return null;
        let label = node.type || '';
        if (node.value) label += `: ${node.value}`;
        if (node.operator) label += `: ${node.operator}`;
        let children = [];
        if (node.children) node.children.forEach(c => { let n = toD3(c); if (n) children.push(n); });
        if (node.left) { let n = toD3(node.left); if (n) children.push(n); }
        if (node.right) { let n = toD3(node.right); if (n) children.push(n); }
        return { name: label, children: children.length > 0 ? children : undefined };
    }

    const data = toD3(tree);
    if (!data) return;

    const root = d3.hierarchy(data);
    const nodeW = 140, nodeH = 36;
    const treeLayout = d3.tree().nodeSize([nodeW, nodeH * 2]);
    treeLayout(root);

    let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
    root.each(d => {
        if (d.x < minX) minX = d.x;
        if (d.x > maxX) maxX = d.x;
        if (d.y > maxY) maxY = d.y;
    });

    const pad = 80;
    const svgW = maxX - minX + nodeW * 2;
    const svgH = maxY + nodeH * 4;
    const offX = -minX + nodeW / 2;

    const svg = d3.select('#treeContainer')
        .append('svg')
        .attr('width', svgW)
        .attr('height', svgH)
        .style('background', 'transparent');

    const g = svg.append('g').attr('transform', `translate(${offX}, 30)`);

    // Líneas
    g.selectAll('.link')
        .data(root.links())
        .enter().append('path')
        .attr('fill', 'none')
        .attr('stroke', 'rgba(139,0,0,0.4)')
        .attr('stroke-width', 1)
        .attr('d', d3.linkVertical().x(d => d.x).y(d => d.y));

    // Nodos
    const node = g.selectAll('.node')
        .data(root.descendants())
        .enter().append('g')
        .attr('transform', d => `translate(${d.x},${d.y})`);

    node.append('rect')
        .attr('x', d => {
            const w = Math.min(d.data.name.length * 6.5, 130);
            return -(w / 2) - 6;
        })
        .attr('y', -12)
        .attr('width', d => Math.min(d.data.name.length * 6.5, 130) + 12)
        .attr('height', 24)
        .attr('rx', 3)
        .attr('fill', d => d.depth === 0 ? '#3a1a00' : d.data.name.includes(':') ? '#0e0810' : '#1a0a10')
        .attr('stroke', d => d.depth === 0 ? '#c9a84c' : d.data.name.includes(':') ? 'rgba(139,0,0,0.5)' : 'rgba(201,168,76,0.3)')
        .attr('stroke-width', d => d.depth === 0 ? 1.5 : 1);

    node.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '0.35em')
        .attr('fill', d => d.depth === 0 ? '#c9a84c' : d.data.name.includes(':') ? '#996644' : '#886644')
        .attr('font-size', '9px')
        .attr('font-family', 'Courier New')
        .text(d => d.data.name.length > 20 ? d.data.name.substring(0, 20) + '..' : d.data.name);
}

function clearTables() {
    document.getElementById('tokensBody').innerHTML = '<tr><td colspan="5" class="empty">Compilando...</td></tr>';
    document.getElementById('symbolsBody').innerHTML = '<tr><td colspan="5" class="empty">Compilando...</td></tr>';
    document.getElementById('errorsBody').innerHTML = '<tr><td colspan="6" class="empty">Compilando...</td></tr>';
    document.getElementById('treeContainer').innerHTML = '<p class="empty">Compilando...</p>';
}

function clearAll() {
    document.getElementById('codeEditor').value = '';
    document.getElementById('resultBox').classList.add('hidden');
    document.getElementById('tokensBody').innerHTML = '<tr><td colspan="5" class="empty">Compila tu código para ver los tokens</td></tr>';
    document.getElementById('symbolsBody').innerHTML = '<tr><td colspan="5" class="empty">Compila tu código para ver la tabla de símbolos</td></tr>';
    document.getElementById('errorsBody').innerHTML = '<tr><td colspan="6" class="empty">No hay errores detectados</td></tr>';
    document.getElementById('treeContainer').innerHTML = '<p class="empty">Compila tu código para ver el árbol de derivación</p>';
}

function loadExample() {
    document.getElementById('codeEditor').value = EXAMPLE_CODE;
}

function showTab(tabName, e) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.getElementById(`tab-${tabName}`).classList.add('active');
    if (e) e.target.classList.add('active');
}