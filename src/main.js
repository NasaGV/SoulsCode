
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
        // Esperar a que el tab sea visible antes de renderizar
        showTab('tree', null);
        setTimeout(() => renderTree(parseResult.tree), 100);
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
    container.style.height = '420px';
    container.style.overflow = 'hidden';
    container.style.position = 'relative';

    function toD3(node) {
        if (!node) return null;
        let label = node.type || '';
        if (node.value) label += `: ${node.value}`;
        if (node.operator) label += `: ${node.operator}`;
        let children = [];
        if (node.children) node.children.forEach(c => { let n = toD3(c); if(n) children.push(n); });
        if (node.left)  { let n = toD3(node.left);  if(n) children.push(n); }
        if (node.right) { let n = toD3(node.right); if(n) children.push(n); }
        return { name: label, children: children.length > 0 ? children : undefined };
    }

    const data = toD3(tree);
    if (!data) return;

    const contW = container.getBoundingClientRect().width || 800;
    const contH = 400;
    if (contW < 100) return;

    const svg = d3.select('#treeContainer')
        .append('svg')
        .attr('width', contW)
        .attr('height', contH)
        .style('display', 'block')
        .style('cursor', 'grab');

    const g = svg.append('g');

    // Zoom y pan
    const zoom = d3.zoom()
        .scaleExtent([0.1, 3])
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        });

    svg.call(zoom);

    // Layout que se ajusta al SVG
    const root = d3.hierarchy(data);
    const treeLayout = d3.tree().nodeSize([140, 70]);
    treeLayout(root);

    // Centrar automáticamente
    const initTransform = d3.zoomIdentity
        .translate(contW * 0.05, 30)
        .scale(1);
    svg.call(zoom.transform, initTransform);

    // Líneas
    g.selectAll('path')
        .data(root.links())
        .enter().append('path')
        .attr('fill', 'none')
        .attr('stroke', 'rgba(139,0,0,0.4)')
        .attr('stroke-width', 1)
        .attr('d', d3.linkVertical().x(d => d.x).y(d => d.y));

    // Nodos
    const node = g.selectAll('g.node')
        .data(root.descendants())
        .enter().append('g')
        .attr('class', 'node')
        .attr('transform', d => `translate(${d.x},${d.y})`);

    node.append('rect')
        .attr('x', d => {
            const w = Math.min(d.data.name.length * 5.5, 100);
            return -(w / 2) - 4;
        })
        .attr('y', -10)
        .attr('width', d => Math.min(d.data.name.length * 5.5, 100) + 8)
        .attr('height', 20)
        .attr('rx', 2)
        .attr('fill', d => d.depth === 0 ? '#3a1a00' : d.data.name.includes(':') ? '#0e0810' : '#1a0a10')
        .attr('stroke', d => d.depth === 0 ? '#c9a84c' : d.data.name.includes(':') ? 'rgba(139,0,0,0.5)' : 'rgba(201,168,76,0.25)')
        .attr('stroke-width', d => d.depth === 0 ? 1.5 : 1);

    node.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '0.35em')
        .attr('fill', d => d.depth === 0 ? '#c9a84c' : d.data.name.includes(':') ? '#996644' : '#886644')
        .attr('font-size', '8px')
        .attr('font-family', 'Courier New')
        .attr('pointer-events', 'none')
        .text(d => d.data.name.length > 16 ? d.data.name.substring(0, 16) + '..' : d.data.name);

    // Hint
    const hint = document.createElement('div');
    hint.style.cssText = 'position:absolute;bottom:6px;width:100%;text-align:center;color:#4a4040;font-size:0.58rem;letter-spacing:2px;font-family:Cinzel,serif;pointer-events:none;';
    hint.textContent = '🖱 Scroll para zoom · Arrastrar para mover';
    container.appendChild(hint);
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