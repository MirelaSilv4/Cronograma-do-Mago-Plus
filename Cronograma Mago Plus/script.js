document.addEventListener("DOMContentLoaded", () => {
  // ELEMENTOS
  const disciplinaEl = document.getElementById("disciplina");
  const conteudoEl = document.getElementById("conteudo");
  const dataEl = document.getElementById("data");
  const diaSemanaEl = document.getElementById("diaSemana");
  const horaEstudoEl = document.getElementById("horaEstudo");
  const horasEl = document.getElementById("horas");
  const prioridadeEl = document.getElementById("prioridade");
  const listaEl = document.getElementById("lista");
  const calendarioEl = document.getElementById("calendario");
  const totalHorasEl = document.getElementById("totalHoras");
  const metaLabelEl = document.getElementById("metaLabel");
  const barraProgressoEl = document.getElementById("barraProgresso");
  const metaInputEl = document.getElementById("metaInput");
  const btnAdd = document.getElementById("btnAdd");
  const btnSalvarMeta = document.getElementById("btnSalvarMeta");

  // DADOS
  let tarefas = JSON.parse(localStorage.getItem("tarefasCalendario")) || [];
  let metaSemana = Number(localStorage.getItem("metaSemana")) || 20;

  const diasSemana = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
  const cores = {
    Humanas:"#ffd56a",
    Natureza:"#6affb1",
    Matemática:"#9c6aff",
    Redação:"#ff6a6a"
  };

  // preenche select de horários (6:00 até 17:30 em passos de 30m)
  function preencherHorasSelect(){
    horaEstudoEl.innerHTML = "";
    for (let h = 6; h <= 17.5; h += 0.5){
      const horaInt = Math.floor(h);
      const min = (h % 1 === 0) ? "00" : "30";
      const label = `${String(horaInt).padStart(2,'0')}:${min}`;
      // valor armazenado como número (ex: 6 ou 6.5)
      const option = document.createElement("option");
      option.value = h;
      option.textContent = label;
      horaEstudoEl.appendChild(option);
    }
  }

  function salvarLocal(){
    localStorage.setItem("tarefasCalendario", JSON.stringify(tarefas));
  }

  function salvarMetaLocal(v){
    localStorage.setItem("metaSemana", String(v));
    metaSemana = Number(v);
  }

  function formatarHora(h){
    const horaInt = Math.floor(Number(h));
    const min = (Number(h) % 1 === 0) ? "00" : "30";
    return `${String(horaInt).padStart(2,'0')}:${min}`;
  }

  function renderLista(){
    listaEl.innerHTML = "";
    tarefas.forEach((t, i) => {
      const div = document.createElement("div");
      div.className = "tarefa";
      const horaLabel = formatarHora(t.hora);
      div.innerHTML = `
        <div>${t.disciplina}</div>
        <div>${t.conteudo}</div>
        <div>${horaLabel}</div>
        <div>${t.data || ''}</div>
        <button class="feito-btn" title="Marcar feito">${t.feito ? '↺' : '✔'}</button>
        <button class="remove-btn" title="Remover">❌</button>
      `;
      // botões
      div.querySelector(".feito-btn").addEventListener("click", ()=> {
        tarefas[i].feito = !tarefas[i].feito;
        salvarLocal(); renderLista(); montarCalendario(); atualizarProgresso();
      });
      div.querySelector(".remove-btn").addEventListener("click", ()=> {
        tarefas.splice(i,1); salvarLocal(); renderLista(); montarCalendario(); atualizarProgresso();
      });

      listaEl.appendChild(div);
    });
  }

  function montarCalendario(){
    calendarioEl.innerHTML = "";
    calendarioEl.innerHTML += `<div></div>`;
    diasSemana.forEach(d => calendarioEl.innerHTML += `<div class="cal-dia">${d}</div>`);

    for (let h = 6; h <= 17.5; h += 0.5){
      calendarioEl.innerHTML += `<div class="cal-hora">${formatarHora(h)}</div>`;
      for (let d = 0; d < 7; d++){
        const idHora = String(h).replace('.', '_');
        calendarioEl.innerHTML += `<div class="celula" id="c-${idHora}-${d}"></div>`;
      }
    }

    // adiciona blocos
    tarefas.forEach(t => {
      const idHora = String(t.hora).replace('.', '_');
      const cel = document.getElementById(`c-${idHora}-${t.diaSemana}`);
      if (cel){
        const bloco = document.createElement("div");
        bloco.className = "bloco";
        bloco.style.background = cores[t.disciplina] || "#cccccc";
        bloco.innerText = t.conteudo;
        cel.appendChild(bloco);
      }
    });
  }

  function atualizarProgresso(){
    const totalEstudado = tarefas
      .filter(t => t.feito)
      .reduce((s,t) => s + Number(t.horas || 0), 0);

    totalHorasEl.textContent = totalEstudado;
    metaLabelEl.textContent = metaSemana;
    const pct = metaSemana > 0 ? Math.min((totalEstudado / metaSemana) * 100, 100) : 0;
    barraProgressoEl.style.width = pct + "%";
  }

  // adicionar tarefa
  btnAdd.addEventListener("click", () => {
    const hVal = Number(horaEstudoEl.value);
    const nova = {
      disciplina: disciplinaEl.value,
      conteudo: conteudoEl.value.trim(),
      data: dataEl.value,
      diaSemana: Number(diaSemanaEl.value),
      hora: hVal,
      horas: Number(horasEl.value) || 0,
      prioridade: prioridadeEl.value,
      feito: false
    };

    // validações básicas
    if (!nova.conteudo){
      alert("Digite o conteúdo.");
      return;
    }
    if (!nova.horas || nova.horas <= 0){
      if(!confirm("Horas não preenchidas ou zero. Deseja continuar?")) return;
    }

    tarefas.push(nova);
    salvarLocal(); renderLista(); montarCalendario(); atualizarProgresso();

    // limpa inputs (opcional)
    conteudoEl.value = "";
    horasEl.value = "";
  });

  // salvar meta
  btnSalvarMeta.addEventListener("click", () => {
    const v = Number(metaInputEl.value);
    if (!v || v <= 0) { alert("Digite uma meta válida (>0)"); return; }
    salvarMetaLocal(v);
    atualizarProgresso();
    metaInputEl.value = "";
  });

  // inicialização
  preencherHorasSelect();
  renderLista();
  montarCalendario();
  atualizarProgresso();
  metaLabelEl.textContent = metaSemana;
});
