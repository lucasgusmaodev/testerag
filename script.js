// --- CONFIGURAÇÕES DO STRAVA ---
const clientId = "238178"; 
const clientSecret = "7372fd1edfc39fbc13be028599e86a83eefab55c";
const redirectUri = "http://127.0.0.1:5500"; 

// --- BANCO DE MISSÕES COM NARRATIVA ---
const mapaMissoes = [
    { 
        nivel: 1, 
        objetivo: 0.5, // 500 metros
        nome: "A Fuga da Vila Sorriso", 
        local: "Orla de Icoaraci", 
        historia: "Os guardas reais estão distraídos com o pôr do sol na Orla! Esta é sua única chance. Corra 500 metros até o trapiche para pegar um barco e sumir na escuridão de Icoaraci.",
        item: "🧥", 
        msg: "Você escapou! O Capuz de Recruta agora esconde seu rosto dos guardas da muralha." 
    },
    { 
        nivel: 2, 
        objetivo: 1.5, 
        nome: "O Mensageiro da Augusto", 
        local: "Augusto Montenegro", 
        historia: "Um aliado ferido te entregou uma carta urgente para o Forte do Castelo. Atravesse 1.5km da estrada perigosa sem ser interceptado pelos saqueadores da floresta!",
        item: "🛡️", 
        msg: "A mensagem foi entregue em Belém! Você recebeu um Escudo de Madeira pela sua bravura." 
    }
];

let progresso = { nivel: 1, xp: 10, itens: [] };

// Seletores
const missaoTitulo = document.getElementById('missao-titulo');
const missaoHistoria = document.getElementById('missao-historia');
const missaoObjetivo = document.getElementById('missao-objetivo');

// Função para exibir a missão ANTES de correr
function carregarMissaoAtual() {
    let missao = mapaMissoes.find(m => m.nivel === progresso.nivel) || mapaMissoes[mapaMissoes.length -1];
    
    missaoTitulo.innerText = missao.nome;
    missaoHistoria.innerText = `"${missao.historia}"`;
    missaoObjetivo.innerText = `OBJETIVO: Correr ${missao.objetivo}km em ${missao.local}`;
}

// Chamar ao carregar a página
carregarMissaoAtual();

// --- LÓGICA STRAVA (Simplificada para o exemplo) ---
const urlParams = new URLSearchParams(window.location.search);
const stravaCode = urlParams.get('code');

if (stravaCode) {
    document.getElementById('btn-strava').innerText = "CONFERINDO MISSÃO...";
    trocarCodigoPorToken(stravaCode);
}

async function trocarCodigoPorToken(code) {
    try {
        const response = await fetch('https://www.strava.com/oauth/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: clientId,
                client_secret: clientSecret,
                code: code,
                grant_type: 'authorization_code'
            })
        });
        const data = await response.json();
        if (data.access_token) { buscarAtividades(data.access_token); }
    } catch (e) { console.error(e); }
}

async function buscarAtividades(token) {
    const response = await fetch(`https://www.strava.com/api/v3/athlete/activities?access_token=${token}`);
    const atividades = await response.json();
    const ultima = atividades.find(a => a.type === 'Run');

    if (ultima) {
        const dist = (ultima.distance / 1000).toFixed(2);
        verificarSucesso(dist);
    }
}

function verificarSucesso(distancia) {
    let m = mapaMissoes.find(m => m.nivel === progresso.nivel);
    
    if (distancia >= m.objetivo) {
        alert(m.msg);
        ganharItem(m.item);
        progresso.nivel++;
        progresso.xp += 30;
        carregarMissaoAtual();
    } else {
        alert(`Você correu ${distancia}km, mas a missão exige ${m.objetivo}km! Tente novamente.`);
    }
    atualizarUI();
    window.history.pushState({}, document.title, "/");
}

function atualizarUI() {
    document.getElementById('nivel-valor').innerText = progresso.nivel;
    document.getElementById('xp-progresso').style.width = progresso.xp + "%";
}

function ganharItem(emoji) {
    const slots = document.querySelectorAll('.item-slot');
    for (let s of slots) {
        if (s.innerText === "?" || s.innerText === "") {
            s.innerText = emoji;
            break;
        }
    }
}

document.getElementById('btn-strava').addEventListener('click', () => {
    window.location.href = `https://www.strava.com/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=activity:read_all`;
});