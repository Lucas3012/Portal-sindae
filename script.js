// Lógica do Site e Gráficos do Dashboard

// Tema Escuro / Claro
const themeToggle = document.getElementById('theme-toggle');
const htmlEl = document.documentElement;

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        htmlEl.classList.toggle('dark');
        if (htmlEl.classList.contains('dark')) {
            themeToggle.innerHTML = '<i class="fas fa-sun text-amber-400"></i>';
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    });
}

// Menu Mobile
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
}

// Modal de Notícias
function openModal(title, text) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-body').innerText = text;
    document.getElementById('modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
}

// Filtro de Editais
const searchEditais = document.getElementById('search-editais');
if (searchEditais) {
    searchEditais.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        document.querySelectorAll('.edital-item').forEach(item => {
            const text = item.getAttribute('data-text');
            if (text.includes(term)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    });
}

// Inicialização dos Gráficos com Chart.js
window.addEventListener('DOMContentLoaded', () => {
    const ctxReajuste = document.getElementById('chartReajuste');
    if (ctxReajuste) {
        new Chart(ctxReajuste, {
            type: 'line',
            data: {
                labels: ['2022', '2023', '2024', '2025', '2026'],
                datasets: [{
                    label: 'Reajuste Sindae (%)',
                    data: [5.8, 6.2, 5.5, 6.0, 6.4],
                    borderColor: '#0056b3',
                    backgroundColor: 'rgba(0, 86, 179, 0.1)',
                    fill: true,
                    tension: 0.3
                }, {
                    label: 'INPC Acumulado (%)',
                    data: [4.5, 5.0, 4.2, 4.8, 5.1],
                    borderColor: '#00bcd4',
                    borderDash: [5, 5],
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }
            }
        });
    }

    const ctxEmpresas = document.getElementById('chartEmpresas');
    if (ctxEmpresas) {
        new Chart(ctxEmpresas, {
            type: 'doughnut',
            data: {
                labels: ['Embasa', 'SAAEs (Municipais)', 'CERB', 'Cetrel / DAC / BRK'],
                datasets: [{
                    data: [68, 18, 8, 6],
                    backgroundColor: ['#0056b3', '#00bcd4', '#10b981', '#f59e0b']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }
            }
        });
    }

    carregarNoticiasSindae();
});

function switchDashboardTab(tab) {
    ['geral', 'empresas', 'juridico'].forEach(t => {
        const btn = document.getElementById(`btn-${t}`);
        if (btn) {
            if (t === tab) {
                btn.className = "px-3 py-1.5 text-xs font-bold rounded-md bg-white dark:bg-slate-600 shadow transition";
            } else {
                btn.className = "px-3 py-1.5 text-xs font-bold rounded-md text-slate-600 dark:text-slate-300 transition";
            }
        }
    });
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function isSafeUrl(url) {
    try {
        const parsed = new URL(url, window.location.origin);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
        return false;
    }
}

// Carregamento automático das notícias geradas pelo GitHub Actions
async function carregarNoticiasSindae() {
    const grid = document.getElementById('noticias-grid');
    const status = document.getElementById('noticias-status');
    if (!grid) return;

    try {
        const resp = await fetch(`./data/noticias.json?v=${Date.now()}`, { cache: 'no-store' });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();

        if (!Array.isArray(data.itens) || data.itens.length === 0) {
            if (status) status.textContent = 'Aguardando primeira sincronização do robô.';
            return;
        }

        grid.innerHTML = data.itens.map(item => {
            const titulo = escapeHtml(item.titulo);
            const dataStr = escapeHtml(item.data || '');
            const url = isSafeUrl(item.url) ? escapeHtml(item.url) : '#';
            return `
                <article class="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 flex flex-col justify-between gap-3">
                    <h4 class="text-sm font-bold text-slate-800 dark:text-white leading-snug">${titulo}</h4>
                    <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>${dataStr}</span>
                        <a href="${url}" target="_blank" rel="noopener noreferrer" class="text-brand-600 dark:text-brand-cyan font-semibold hover:underline">Ler no SINDAE-BA →</a>
                    </div>
                </article>
            `;
        }).join('');

        if (status && data.atualizado_em) {
            const dt = new Date(data.atualizado_em);
            status.textContent = `Atualizado em ${dt.toLocaleString('pt-BR')}`;
        }
    } catch {
        if (status) status.textContent = 'Exibindo destaques fixos do portal.';
    }
}
