const API = 'https://jsonplaceholder.typicode.com';
let users = [], posts = [], comments = [];

// 1) Busca na API só se não houver cache no localStorage
async function carregar(rota) {
    const salvo = localStorage.getItem(rota);
    if (salvo) return JSON.parse(salvo);

    const resp = await fetch(`${API}/${rota}`);
    const dados = await resp.json();
    localStorage.setItem(rota, JSON.stringify(dados));
    return dados;
}

// 2) Foto pelo id do usuário
const foto = (id) => `https://i.pravatar.cc/150?img=${id}`;

// 3) Junta o autor a cada post (map + find)
function postsComAutor() {
    return posts.map(p => {
    const autor = users.find(u => u.id === p.userId);
    return { ...p, autorNome: autor.name, autorEmail: autor.email };
    });
}

// 4) Filtro dinâmico (filter)
function filtrar(termo) {
    const t = termo.toLowerCase().trim();
    return postsComAutor().filter(p =>
    p.autorNome.toLowerCase().includes(t) ||
    p.autorEmail.toLowerCase().includes(t) ||
    String(p.id).includes(t)
    );
}

// 5) Grid de posts (map)
function renderPosts(lista) {
    const grid = document.getElementById('gridPosts');
    if (lista.length === 0) {
    grid.innerHTML = '<p>Nenhum post encontrado.</p>';
    return;
    }
    grid.innerHTML = lista.map(p => `
    <div class="card" data-id="${p.id}">
        <span class="id">Post #${p.id}</span>
        <h3>${p.title}</h3>
        <p class="autor">👤 ${p.autorNome}</p>
        <p class="email">${p.autorEmail}</p>
    </div>
    `).join('');
}

// 6) Usuários com contagem de posts (filter + reduce + map combinados)
function renderUsers(lista) {
    const contagem = lista.reduce((acc, p) => {
    acc[p.userId] = (acc[p.userId] || 0) + 1;
    return acc;
    }, {});

    const visiveis = users.filter(u => contagem[u.id]);

    document.getElementById('listaUsers').innerHTML = visiveis.map(u => `
    <div class="user">
        <img src="${foto(u.id)}" alt="${u.name}">
        <h3>${u.name}</h3>
        <p>${u.email}</p>
        <p><strong>${contagem[u.id]}</strong> posts</p>
    </div>
    `).join('');
}

// 7) Contador de itens carregados
function renderContador() {
    document.getElementById('contador').textContent =
    `📊 Carregados: ${users.length} users | ${posts.length} posts | ${comments.length} comments`;
}

// 8) Detalhe do post com comentários
function mostrarDetalhe(id) {
    const post = postsComAutor().find(p => p.id === id);
    const coments = comments.filter(c => c.postId === id);

    document.getElementById('detalhe').innerHTML = `
    <h2>${post.title}</h2>
    <p class="autor">👤 ${post.autorNome} (${post.autorEmail})</p>
    <p>${post.body}</p>
    <h3>💬 Comentários (${coments.length})</h3>
    ${coments.map(c => `
        <div class="comentario">
        <strong>${c.name}</strong><br>
        <small>${c.email}</small>
        <p>${c.body}</p>
        </div>
    `).join('')}
    `;
    trocarTela('viewDetalhe');
}

// 9) Troca de telas
function trocarTela(id) {
    ['viewPosts', 'viewUsers', 'viewDetalhe'].forEach(v =>
    document.getElementById(v).classList.toggle('hidden', v !== id)
    );
    document.getElementById('btnPosts').classList.toggle('ativo', id === 'viewPosts');
    document.getElementById('btnUsers').classList.toggle('ativo', id === 'viewUsers');
}

function atualizar() {
    const lista = filtrar(document.getElementById('busca').value);
    renderPosts(lista);
    renderUsers(lista);
}

// 10) Eventos
document.getElementById('busca').addEventListener('input', atualizar);
document.getElementById('btnPosts').addEventListener('click', () => trocarTela('viewPosts'));
document.getElementById('btnUsers').addEventListener('click', () => trocarTela('viewUsers'));
document.getElementById('btnVoltar').addEventListener('click', () => trocarTela('viewPosts'));
document.getElementById('gridPosts').addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (card) mostrarDetalhe(Number(card.dataset.id));
});

// 11) Início
async function iniciar() {
    try {
    [users, posts, comments] = await Promise.all([
        carregar('users'), carregar('posts'), carregar('comments')
    ]);
    renderContador();
    atualizar();
    } catch (erro) {
    document.getElementById('contador').textContent = 'Erro ao carregar os dados.';
    console.error(erro);
    }
}
iniciar();