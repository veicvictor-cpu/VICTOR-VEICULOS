/*
 * Victor Veículos CRM — JavaScript
 * script.js
 */

// ─── STORES ───
let leads    = JSON.parse(localStorage.getItem('vv_leads')    || '[]');
let clientes = JSON.parse(localStorage.getItem('vv_clientes') || '[]');
let diretores= JSON.parse(localStorage.getItem('vv_diretores')|| 'null') || [
  {dept:'Leads',      nome:'Victor Silva',  role:'Diretor de Leads',      resp:'Gestão e qualificação de todos os leads de plataformas digitais.',   meta:'30 leads/mês',   stats:['OLX','Webmotors','FB']},
  {dept:'Prospecção', nome:'Victor Costa',  role:'Diretor de Prospecção', resp:'Captação ativa via cold call, parcerias e eventos presenciais.',      meta:'20 contatos/sem',stats:['Cold Call','Eventos']},
  {dept:'Marketing',  nome:'Victor Mendes', role:'Diretor de Marketing',  resp:'Gestão de anúncios, redes sociais e campanhas de tráfego pago.',     meta:'R$5k ADS/mês',   stats:['Tráfego Pago','Stories']},
  {dept:'Financeiro', nome:'Victor Rocha',  role:'Diretor Financeiro',    resp:'Controle de propostas, financiamentos, consórcios e resultados.',    meta:'R$500k/mês',     stats:['Financiamento','Consórcio']},
  {dept:'Pós Venda',  nome:'Victor Alves',  role:'Diretor de Pós-Venda',  resp:'Relacionamento pós compra, revisões e programa de indicações.',      meta:'NPS > 90',        stats:['NPS','Indicações']}
];

let sortField='prioridade', sortDir=1, editingId=null, editingCliId=null;

const MSGS=[
  'Olá, [NOME]! 😊 Meu nome é Victor, consultor de veículos.\nVi seu interesse no [VEÍCULO] — tenho disponível e separei as fotos! 📸 Posso enviar agora?',
  'Oi, [NOME]! 👋 Ontem enviei as informações do [VEÍCULO] — conseguiu visualizar?\nQuero tirar qualquer dúvida e te ajudar a garantir o melhor negócio. 🚗',
  '[NOME], passando rapidinho! ⚡ O [VEÍCULO] está com bastante procura essa semana.\nTenho condições especiais pra fechar essa semana! 🤝',
  'Olá, [NOME]! Última vez que te contato por esse veículo! 😄\nAinda tem interesse no [VEÍCULO] ou mudou de planos? Uma resposta já me ajuda! 🙏',
  'Oi, [NOME]! Bom dia! ☀️ Acabaram de chegar novidades e lembrei de você!\nTem um [VEÍCULO ALTERNATIVO] excelente. Posso mandar as fotos? 📲',
  '🚗 NOVIDADES — VICTOR VEÍCULOS\n\n🔥 [VEÍCULO 1] — [ANO] — R$ [VALOR]\n✅ [VEÍCULO 2] — [ANO] — R$ [VALOR]\n⭐ [VEÍCULO 3] — [ANO] — R$ [VALOR]\n\nCondições especiais + financiamento! Responda aqui! 👊'
];

const OI={'Webmotors':'🚘','OLX':'🛒','Facebook':'👥','Mercado Livre':'🛍️','Site da loja':'🌐','Indicação':'⭐','Amigos':'🤝','Cliente':'🏆'};
const SC={'Novo lead':'status-novo','Primeiro contato':'status-contato','Aguardando resposta':'status-aguardando','Em negociação':'status-negociando','Interessado':'status-interessado','Visita agendada':'status-visita','Proposta enviada':'status-proposta','Fechado':'status-fechado','Perdido':'status-perdido','Follow-up longo prazo':'status-longo'};
const FI={'Novo lead':'🆕','Primeiro contato':'📤','Aguardando resposta':'⏳','Em negociação':'💬','Interessado':'👍','Visita agendada':'📍','Proposta enviada':'📝','Fechado':'✅','Perdido':'❌','Follow-up longo prazo':'🔄'};
const DAC=['av-lead','av-prosp','av-mkt','av-fin','av-pos'];
const DAV=['#2563eb','#16a34a','#E8640A','#d97706','#7c3aed'];

// ─── NAV ───
function showPage(n){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.mobile-nav-item').forEach(b=>b.classList.remove('active'));
  document.getElementById('page-'+n).classList.add('active');
  const btn = document.getElementById('btn-'+n);
  if(btn) btn.classList.add('active');
  const mBtn = document.getElementById('mobile-btn-'+n);
  if(mBtn) mBtn.classList.add('active');
  if(n==='home')updateHome();
  if(n==='crm')renderTable();
  if(n==='clientes')renderClientesTable();
  if(n==='vendas')initVendasPage();
  if(n==='estoque')renderEstoque();
}

// ─── MOBILE MENU ───
function toggleMobileMenu(){
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('sb-overlay');
  sb.classList.toggle('mobile-open');
  ov.classList.toggle('open');
}
function closeMobileMenu(){
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.getElementById('sb-overlay').classList.remove('open');
}

// ─── CLOCK ───
function updateClock(){
  const now=new Date();
  document.getElementById('nav-clock').textContent=now.toLocaleDateString('pt-BR')+' '+now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
}
setInterval(updateClock,1000); updateClock();

// ─── HOME ───
function updateHome(){
  const today=new Date().toISOString().split('T')[0];
  const tot=leads.length, hot=leads.filter(l=>l.temperatura==='Quente').length;
  const neg=leads.filter(l=>['Em negociação','Interessado','Visita agendada','Proposta enviada'].includes(l.status)).length;
  const fec=leads.filter(l=>l.status==='Fechado').length;
  const conv=tot?Math.round(fec/tot*100):0;
  const flw=leads.filter(l=>l.proximoContato===today&&!['Fechado','Perdido'].includes(l.status)).length;
  document.getElementById('stat-total').textContent=tot;
  document.getElementById('stat-hot').textContent=hot;
  document.getElementById('stat-neg').textContent=neg;
  document.getElementById('stat-fechado').textContent=fec;
  document.getElementById('stat-conv').textContent=conv+'%';
  document.getElementById('stat-followup').textContent=flw;
  document.getElementById('conv-bar').style.width=conv+'%';
  document.getElementById('nav-badge').textContent=flw;
  const mb=document.getElementById('mobile-badge');
  if(mb){mb.textContent=flw;mb.style.display=flw>0?'inline-block':'none';}
  const allS=['Novo lead','Primeiro contato','Aguardando resposta','Em negociação','Interessado','Visita agendada','Proposta enviada','Fechado','Perdido','Follow-up longo prazo'];
  document.getElementById('funil-grid').innerHTML=allS.map(s=>`<div class="funil-card" onclick="filterByStatus('${s}')"><div class="funil-card-icon">${FI[s]}</div><div><div class="funil-name">${s}</div><div class="funil-count">${leads.filter(l=>l.status===s).length}</div></div></div>`).join('');
  const toF=leads.filter(l=>l.proximoContato===today&&!['Fechado','Perdido'].includes(l.status));
  document.getElementById('followups-hoje').innerHTML=toF.length===0
    ?'<div class="empty-state"><div class="es-icon">✅</div><p>Nenhum follow-up hoje!</p></div>'
    :toF.map(l=>`<div class="alert-box" onclick="openDrawer(${l.id})"><div class="alert-dot"></div><div class="alert-content"><div class="alert-name">${l.nome} <span class="tag tag-${l.temperatura==='Quente'?'hot':l.temperatura==='Morno'?'warm':'cold'}">${l.temperatura}</span></div><div class="alert-detail">${OI[l.origem]||'📌'} ${l.origem} · ${l.veiculo||'—'} · Tent. ${l.tentativas||0}</div></div><div class="alert-action">Ver →</div></div>`).join('');

  // ─── ALERTAS ───
  const alertas = [];
  const mm = new Date().getMonth()+1;
  const dd = new Date().getDate();

  // Aniversários de hoje e próximos 3 dias
  clientes.forEach(c=>{
    if(!c.aniversario) return;
    const [,am,ad] = c.aniversario.split('-').map(Number);
    const diasAte = ((am-mm)*30+(ad-dd)+365)%365;
    if(diasAte===0) alertas.push({tipo:'aniv-hoje',icon:'🎂',cor:'var(--accent)',bg:'#fff7ed',border:'#fed7aa',msg:`<strong>${c.nome}</strong> faz aniversário <strong>HOJE!</strong>`,sub:c.veiculo?`Cliente: ${c.veiculo}`:'',acao:`copiarPadraoAniv('${c.nome}','${c.telefone}')`,label:'Enviar Parabéns'});
    else if(diasAte<=3) alertas.push({tipo:'aniv-prox',icon:'🎉',cor:'var(--blue)',bg:'var(--blue-bg)',border:'var(--blue-border)',msg:`<strong>${c.nome}</strong> faz aniversário em <strong>${diasAte} dia(s)</strong>`,sub:c.veiculo?`Cliente: ${c.veiculo}`:'',acao:``,label:''});
  });

  // Leads parados (sem contato há mais de X dias conforme temperatura)
  leads.forEach(l=>{
    if(['Fechado','Perdido'].includes(l.status)) return;
    if(!l.proximoContato) return;
    const diasAtraso = Math.floor((new Date()-new Date(l.proximoContato+'T00:00:00'))/86400000);
    const limite = l.temperatura==='Quente'?3:l.temperatura==='Morno'?7:14;
    if(diasAtraso>0 && diasAtraso>=limite){
      alertas.push({tipo:'lead-parado',icon:'⏰',cor:'var(--red)',bg:'var(--red-bg)',border:'var(--red-border)',msg:`Lead <strong>${l.nome}</strong> parado há <strong>${diasAtraso} dias</strong>`,sub:`${l.temperatura} · ${l.status} · ${l.veiculo||'—'}`,acao:`showPage('crm');openDrawer(${l.id})`,label:'Ver Lead'});
    }
  });

  const sec = document.getElementById('alertas-section');
  const cont = document.getElementById('alertas-container');
  if(alertas.length>0){
    sec.style.display='block';
    cont.innerHTML = alertas.slice(0,8).map(a=>`
      <div style="background:${a.bg};border:1px solid ${a.border};border-left:4px solid ${a.cor};border-radius:9px;padding:12px 14px;display:flex;align-items:center;gap:10px">
        <span style="font-size:22px;flex-shrink:0">${a.icon}</span>
        <div style="flex:1;min-width:0">
          <div style="font-size:13px;color:var(--text)">${a.msg}</div>
          ${a.sub?`<div style="font-size:11px;color:var(--text3);margin-top:2px">${a.sub}</div>`:''}
        </div>
        ${a.acao?`<button onclick="${a.acao}" style="background:${a.cor};color:#fff;border:none;border-radius:6px;padding:6px 12px;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap">${a.label}</button>`:''}
      </div>`).join('');
  } else { sec.style.display='none'; }
}
function filterByStatus(s){showPage('crm');document.getElementById('filter-status').value=s;renderTable();}

function copiarPadraoAniv(nome, tel){
  const msg = `🎂 Feliz Aniversário, ${nome}! 🎉\n\nEm nome de toda a equipe Victor Veículos, desejamos um dia incrível pra você!\nSempre será um prazer atendê-lo(a) novamente.\n\nAbraço! 🚗`;
  navigator.clipboard.writeText(msg).then(()=>showToast('🎂 Mensagem copiada!'));
  const enc = encodeURIComponent(msg);
  const num = (tel||'').replace(/\D/g,'');
  if(num) window.open(`https://wa.me/55${num}?text=${enc}`,'_blank');
}

// ─── MODAL LEAD ───
function openModal(id){
  editingId=id||null;
  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('modal-title').textContent=id?'EDITAR LEAD':'NOVO LEAD';
  if(id){const l=leads.find(x=>x.id===id);['nome','telefone','origem','veiculo','temperatura','status'].forEach(f=>document.getElementById('f-'+f).value=l[f]||'');document.getElementById('f-data').value=l.data||'';document.getElementById('f-proximo').value=l.proximoContato||'';document.getElementById('f-obs').value=l.obs||'';document.getElementById('edit-id').value=l.id;}
  else{['nome','telefone','veiculo','obs'].forEach(f=>document.getElementById('f-'+f).value='');document.getElementById('f-origem').value='Webmotors';document.getElementById('f-temperatura').value='Morno';document.getElementById('f-status').value='Novo lead';document.getElementById('f-data').value=document.getElementById('f-proximo').value=new Date().toISOString().split('T')[0];document.getElementById('edit-id').value='';}
}
function closeModal(){document.getElementById('modal-overlay').classList.remove('open');}
function saveLead(){
  const nome=document.getElementById('f-nome').value.trim(),tel=document.getElementById('f-telefone').value.trim();
  if(!nome||!tel){showToast('⚠️ Nome e telefone obrigatórios!');return;}
  const id=editingId||Date.now();
  const lead={id,nome,telefone:tel,origem:document.getElementById('f-origem').value,veiculo:document.getElementById('f-veiculo').value,temperatura:document.getElementById('f-temperatura').value,status:document.getElementById('f-status').value,data:document.getElementById('f-data').value,proximoContato:document.getElementById('f-proximo').value,obs:document.getElementById('f-obs').value,tentativas:editingId?(leads.find(x=>x.id===editingId)?.tentativas||0):0,historico:editingId?(leads.find(x=>x.id===editingId)?.historico||[]):[{data:new Date().toLocaleDateString('pt-BR'),acao:'Lead criado',nota:''}]};
  if(editingId){lead.historico.push({data:new Date().toLocaleDateString('pt-BR'),acao:'Atualizado',nota:lead.status});leads[leads.findIndex(x=>x.id===editingId)]=lead;showToast('✅ Lead atualizado!');}
  else{leads.push(lead);showToast('✅ Lead cadastrado!');}
  saveData();closeModal();renderTable();updateHome();
}

// ─── DRAWER ───
function openDrawer(id){
  const l=leads.find(x=>x.id===id);if(!l)return;
  const tg=l.temperatura==='Quente'?'hot':l.temperatura==='Morno'?'warm':'cold';
  const fd=[{d:'Dia 0',a:'1º Contato'},{d:'Dia 1',a:'2º Contato'},{d:'Dia 3',a:'3º Contato'},{d:'Dia 7',a:'Última Tent.'},{d:'Dia 15',a:'Reativação'},{d:'Dia 30',a:'Transmissão'}];
  document.getElementById('drawer-content').innerHTML=`
    <div style="display:flex;justify-content:flex-end;margin-bottom:12px"><button class="drawer-close" onclick="closeDrawer()">✕</button></div>
    <div class="drawer-name">${l.nome}</div>
    <div class="drawer-vehicle">🚗 ${l.veiculo||'—'}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
      <span class="tag tag-${tg}">${l.temperatura}</span>
      <span class="status-badge ${SC[l.status]||'status-novo'}">${l.status}</span>
    </div>
    <div class="info-grid">
      <div class="info-item"><div class="info-item-label">Telefone</div><div class="info-item-val" style="font-family:'JetBrains Mono';font-size:12px">${l.telefone}</div></div>
      <div class="info-item"><div class="info-item-label">Origem</div><div class="info-item-val">${OI[l.origem]||'📌'} ${l.origem}</div></div>
      <div class="info-item"><div class="info-item-label">1º Contato</div><div class="info-item-val" style="font-size:12px">${l.data||'—'}</div></div>
      <div class="info-item"><div class="info-item-label">Próximo</div><div class="info-item-val" style="font-size:12px;color:var(--accent)">${l.proximoContato||'—'}</div></div>
      <div class="info-item"><div class="info-item-label">Tentativas</div><div class="info-item-val" style="color:var(--accent)">${l.tentativas||0}</div></div>
    </div>
    ${l.obs?`<div class="msg-panel" style="margin-bottom:12px"><div class="msg-panel-header">📝 Obs</div><div class="msg-preview">${l.obs}</div></div>`:''}
    <div class="followup-schedule" style="margin-bottom:13px">
      <div class="followup-title">Sequência de Follow-up</div>
      ${fd.map((s,i)=>`<div class="followup-step"><span class="fs-day">${s.d}</span><span class="fs-action">${s.a}</span><span class="${i<(l.tentativas||0)?'fs-done':'fs-pending'}">${i<(l.tentativas||0)?'✅':'○'}</span></div>`).join('')}
    </div>
    <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px">
      <button class="btn-primary" style="font-size:12px;padding:6px 13px" onclick="registerContact(${l.id})">📲 Registrar Contato</button>
      <button class="btn-outline" style="font-size:12px;padding:5px 11px" onclick="openModal(${l.id});closeDrawer()">✏️ Editar</button>
      <button class="btn-outline" style="font-size:12px;padding:5px 11px;color:var(--red);border-color:var(--red)" onclick="deleteLead(${l.id})">🗑 Remover</button>
    </div>
    ${(l.historico||[]).length>0?`<div class="section-title" style="margin-bottom:9px">Histórico</div><div class="timeline">${[...(l.historico||[])].reverse().map(h=>`<div class="timeline-item"><div class="tl-date">${h.data}</div><div class="tl-action">${h.acao}</div>${h.nota?`<div class="tl-note">${h.nota}</div>`:''}</div>`).join('')}</div>`:''}`;
  document.getElementById('drawer-overlay').classList.add('open');
  document.getElementById('drawer').classList.add('open');
}
function registerContact(id){
  const l=leads.find(x=>x.id===id);if(!l)return;
  l.tentativas=(l.tentativas||0)+1;
  if(!l.historico)l.historico=[];
  l.historico.push({data:new Date().toLocaleDateString('pt-BR'),acao:`Contato ${l.tentativas} registrado`,nota:''});
  const iv=[1,2,4,7,15,30],nd=iv[Math.min(l.tentativas-1,iv.length-1)]||30;
  const nx=new Date();nx.setDate(nx.getDate()+nd);
  l.proximoContato=nx.toISOString().split('T')[0];
  if(l.tentativas>=4&&l.status==='Aguardando resposta')l.status='Follow-up longo prazo';
  if(l.status==='Novo lead')l.status='Primeiro contato';
  saveData();renderTable();updateHome();openDrawer(id);
  showToast(`📲 Contato ${l.tentativas}! Próximo: ${nx.toLocaleDateString('pt-BR')}`);
}
function closeDrawer(){document.getElementById('drawer-overlay').classList.remove('open');document.getElementById('drawer').classList.remove('open');}

// ─── LEADS TABLE ───
function renderTable(){
  const s=document.getElementById('search-input').value.toLowerCase();
  const fS=document.getElementById('filter-status').value,fT=document.getElementById('filter-temp').value,fO=document.getElementById('filter-origin').value;
  const today=new Date().toISOString().split('T')[0];
  let f=leads.filter(l=>{const ms=!s||l.nome.toLowerCase().includes(s)||(l.veiculo||'').toLowerCase().includes(s)||l.telefone.includes(s);return ms&&(!fS||l.status===fS)&&(!fT||l.temperatura===fT)&&(!fO||l.origem===fO);});
  f.sort((a,b)=>{let va=a[sortField]||'',vb=b[sortField]||'';if(sortField==='prioridade'){const p={'Quente':1,'Morno':2,'Frio':3};va=p[a.temperatura]||9;vb=p[b.temperatura]||9;}return(va<vb?-1:va>vb?1:0)*sortDir;});
  const tb=document.getElementById('leads-tbody'),em=document.getElementById('empty-crm');
  if(f.length===0){tb.innerHTML='';em.style.display='block';return;}em.style.display='none';
  tb.innerHTML=f.map(l=>{
    const tc=l.temperatura==='Quente'?'priority-1':l.temperatura==='Morno'?'priority-2':'priority-4';
    const tt=l.temperatura==='Quente'?'hot':l.temperatura==='Morno'?'warm':'cold';
    const iT=l.proximoContato===today,iL=l.proximoContato&&l.proximoContato<today&&!['Fechado','Perdido'].includes(l.status);
    return `<tr class="${iL?'row-urgent':iT?'row-today':''}">
      <td><span class="priority-dot ${tc}"></span></td>
      <td><div class="lead-name">${l.nome}</div></td>
      <td><div class="lead-phone">${l.telefone}</div></td>
      <td>${OI[l.origem]||'📌'} ${l.origem}</td>
      <td><div class="lead-veiculo" title="${l.veiculo||''}">${l.veiculo||'—'}</div></td>
      <td><span class="tag tag-${tt}">${l.temperatura}</span></td>
      <td><span class="status-badge ${SC[l.status]||'status-novo'}">${l.status}</span></td>
      <td style="text-align:center;font-weight:600;color:var(--accent)">${l.tentativas||0}</td>
      <td style="font-family:'JetBrains Mono';font-size:11px;color:${iL?'var(--red)':iT?'var(--accent)':'var(--text3)'}">${l.proximoContato||'—'}${iL?' ⚠️':iT?' 🔔':''}</td>
      <td><div class="action-btns"><button class="action-btn" onclick="openDrawer(${l.id})">👁</button><button class="action-btn" onclick="openModal(${l.id})">✏️</button><button class="action-btn danger" onclick="deleteLead(${l.id})">🗑</button></div></td>
    </tr>`;
  }).join('');
}
function sortTable(f){if(sortField===f)sortDir*=-1;else{sortField=f;sortDir=1;}renderTable();}
function deleteLead(id){if(!confirm('Remover este lead?'))return;leads=leads.filter(x=>x.id!==id);saveData();renderTable();updateHome();closeDrawer();showToast('🗑 Lead removido.');}

// ─── CLIENTES ───
function openClienteModal(id){
  editingCliId=id||null;
  document.getElementById('modal-cli-overlay').classList.add('open');
  document.getElementById('modal-cli-title').textContent=id?'EDITAR CLIENTE':'NOVO CLIENTE';
  const newFields=['nome','telefone','cidade','veiculo','obs','cpf','rg','email','cep','endereco','numero','bairro'];
  if(id){
    const c=clientes.find(x=>x.id===id);
    newFields.forEach(f=>document.getElementById('c-'+f).value=c[f]||'');
    document.getElementById('c-aniversario').value=c.aniversario||'';
    document.getElementById('c-preco').value=c.preco||'';
    document.getElementById('c-pagamento').value=c.pagamento||'À vista';
    document.getElementById('c-data').value=c.data||'';
    document.getElementById('c-sexo').value=c.sexo||'';
    document.getElementById('c-portal').value=c.portal||'';
    document.getElementById('cli-edit-id').value=c.id;
  } else {
    newFields.forEach(f=>document.getElementById('c-'+f).value='');
    document.getElementById('c-aniversario').value='';
    document.getElementById('c-preco').value='';
    document.getElementById('c-preco-anuncio').value='';
    document.getElementById('c-estoque-id').value='';
    document.getElementById('c-pagamento').value='À vista';
    document.getElementById('c-data').value=new Date().toISOString().split('T')[0];
    document.getElementById('c-sexo').value='';
    document.getElementById('c-portal').value='';
    document.getElementById('cli-edit-id').value='';
    document.getElementById('c-desconto-row').style.display='none';
  }
}
function closeClienteModal(){document.getElementById('modal-cli-overlay').classList.remove('open');}
function saveCliente(){
  const nome=document.getElementById('c-nome').value.trim(),tel=document.getElementById('c-telefone').value.trim();
  if(!nome||!tel){showToast('⚠️ Nome e telefone obrigatórios!');return;}
  const id=editingCliId||Date.now();
  const c={
    id,nome,telefone:tel,
    sexo:document.getElementById('c-sexo').value,
    cpf:document.getElementById('c-cpf').value,
    rg:document.getElementById('c-rg').value,
    email:document.getElementById('c-email').value,
    cep:document.getElementById('c-cep').value,
    endereco:document.getElementById('c-endereco').value,
    numero:document.getElementById('c-numero').value,
    bairro:document.getElementById('c-bairro').value,
    cidade:document.getElementById('c-cidade').value,
    portal:document.getElementById('c-portal').value,
    aniversario:document.getElementById('c-aniversario').value,
    veiculo:document.getElementById('c-veiculo').value,
    preco:parseFloat(document.getElementById('c-preco').value)||0,
    precoAnuncio:parseFloat(document.getElementById('c-preco-anuncio').value)||0,
    pagamento:document.getElementById('c-pagamento').value,
    data:document.getElementById('c-data').value,
    obs:document.getElementById('c-obs').value,
    estoqueId:document.getElementById('c-estoque-id').value||null
  };
  if(editingCliId){clientes[clientes.findIndex(x=>x.id===editingCliId)]=c;showToast('✅ Cliente atualizado!');}
  else{
    clientes.push(c);
    // Auto: marcar veículo do estoque como Vendido
    if(c.estoqueId){
      const ev = estoque.find(x=>x.id===parseInt(c.estoqueId)||x.id===c.estoqueId);
      if(ev){
        ev.status='Vendido';
        saveEstoqueData();
        showToast('✅ Cliente cadastrado! Veículo marcado como Vendido no estoque.');
      } else { showToast('✅ Cliente cadastrado!'); }
    } else { showToast('✅ Cliente cadastrado!'); }
  }
  saveClientesData();closeClienteModal();renderClientesTable();
}

function verificarDescontoCliente(){
  const anuncio = parseFloat(document.getElementById('c-preco-anuncio').value)||0;
  const pago    = parseFloat(document.getElementById('c-preco').value)||0;
  const row     = document.getElementById('c-desconto-row');
  const info    = document.getElementById('c-desconto-info');
  if(!anuncio||!pago){ row.style.display='none'; return; }
  row.style.display='block';
  const diff = anuncio - pago;
  if(diff===0){
    info.style.cssText='background:var(--green-bg);border:1px solid var(--green-border);border-radius:8px;padding:10px 14px;font-size:13px;font-weight:600;color:var(--green)';
    info.innerHTML='✅ Venda pelo valor cheio — sem desconto!';
  } else if(diff>0){
    const pct = ((diff/anuncio)*100).toFixed(1);
    info.style.cssText='background:var(--yellow-bg);border:1px solid var(--yellow-border);border-radius:8px;padding:10px 14px;font-size:13px;font-weight:600;color:var(--yellow)';
    info.innerHTML=`⬇️ Desconto de <strong>R$ ${diff.toLocaleString('pt-BR')}</strong> (${pct}%) — Anúncio: R$ ${anuncio.toLocaleString('pt-BR')}`;
  } else {
    const pct = ((-diff/anuncio)*100).toFixed(1);
    info.style.cssText='background:var(--green-bg);border:1px solid var(--green-border);border-radius:8px;padding:10px 14px;font-size:13px;font-weight:600;color:var(--green)';
    info.innerHTML=`⬆️ Venda acima do anúncio em <strong>R$ ${Math.abs(diff).toLocaleString('pt-BR')}</strong> (+${pct}%)!`;
  }
}

async function buscaCEP(cep){
  const c=cep.replace(/\D/g,'');
  if(c.length!==8)return;
  try{
    const r=await fetch(`https://viacep.com.br/ws/${c}/json/`);
    const d=await r.json();
    if(!d.erro){
      document.getElementById('c-endereco').value=d.logradouro||'';
      document.getElementById('c-bairro').value=d.bairro||'';
      document.getElementById('c-cidade').value=d.localidade||'';
      showToast('📍 Endereço preenchido pelo CEP!');
    }
  }catch(e){}
}
function renderClientesTable(){
  const s=(document.getElementById('cli-search')?.value||'').toLowerCase(),fP=document.getElementById('cli-filter-pag')?.value||'';
  let f=clientes.filter(c=>{const ms=!s||c.nome.toLowerCase().includes(s)||(c.veiculo||'').toLowerCase().includes(s)||(c.cidade||'').toLowerCase().includes(s);return ms&&(!fP||c.pagamento===fP);});
  const mm=new Date().getMonth()+1;
  document.getElementById('cli-total').textContent=clientes.length;
  document.getElementById('cli-receita').textContent='R$'+Math.round(clientes.reduce((s,c)=>s+(c.preco||0),0)/1000)+'k';
  document.getElementById('cli-aniv').textContent=clientes.filter(c=>{if(!c.aniversario)return false;return parseInt(c.aniversario.split('-')[1])===mm;}).length;
  document.getElementById('cli-fin').textContent=clientes.filter(c=>c.pagamento==='Financiamento').length;
  const tb=document.getElementById('clientes-tbody'),em=document.getElementById('empty-clientes');
  if(f.length===0){tb.innerHTML='';em.style.display='block';return;}em.style.display='none';
  tb.innerHTML=f.map(c=>{
    const anivFmt=c.aniversario?new Date(c.aniversario+'T00:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}):'—';
    const dataFmt=c.data?new Date(c.data+'T00:00:00').toLocaleDateString('pt-BR'):'—';
    const isMes=c.aniversario&&parseInt(c.aniversario.split('-')[1])===mm;
    return `<tr>
      <td><div class="lead-name">${c.nome}${isMes?' 🎂':''}</div></td>
      <td><div class="lead-phone">${c.telefone}</div></td>
      <td style="color:var(--text2)">${c.cidade||'—'}</td>
      <td style="font-weight:${isMes?700:400};color:${isMes?'var(--accent)':'var(--text2)'}">${anivFmt}${isMes?' 🎉':''}</td>
      <td><div class="lead-veiculo">${c.veiculo||'—'}</div></td>
      <td style="font-weight:600;color:var(--green)">${c.preco?'R$ '+c.preco.toLocaleString('pt-BR'):'—'}</td>
      <td><span class="tag ${c.pagamento==='À vista'?'tag-green':c.pagamento==='Financiamento'?'tag-cold':c.pagamento==='Consórcio'?'tag-purple':'tag-warm'}">${c.pagamento}</span></td>
      <td style="color:var(--text3);font-family:'JetBrains Mono';font-size:11px">${dataFmt}</td>
      <td><div class="action-btns"><button class="action-btn" onclick="openClienteModal(${c.id})">✏️</button><button class="action-btn danger" onclick="deleteCliente(${c.id})">🗑</button></div></td>
    </tr>`;
  }).join('');
}
function deleteCliente(id){if(!confirm('Remover este cliente?'))return;clientes=clientes.filter(x=>x.id!==id);saveClientesData();renderClientesTable();showToast('🗑 Cliente removido.');}
function exportClientesCSV(){const h=['Nome','Telefone','Cidade','Aniversário','Veículo','Preço','Pagamento','Data','Obs'];const r=clientes.map(c=>[c.nome,c.telefone,c.cidade||'',c.aniversario||'',c.veiculo,c.preco||0,c.pagamento,c.data||'',c.obs||''].map(v=>`"${v}"`).join(','));const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,\uFEFF'+encodeURIComponent([h.join(','),...r].join('\n'));a.download='clientes-victor.csv';a.click();showToast('📥 CSV exportado!');}

// ─── DIRETORES ───
const DICONS={'Leads':'📊','Prospecção':'🎯','Marketing':'📱','Financeiro':'💰','Pós Venda':'🤝'};
function renderDiretores(){
  document.getElementById('diretores-grid').innerHTML=diretores.map((d,i)=>`
    <div class="diretor-card" style="cursor:default">
      <div class="diretor-avatar ${DAC[i]}">${avatarSVG(DAV[i])}</div>
      <div class="diretor-dept">${DICONS[d.dept]||'🏢'} ${d.dept}</div>
      <div class="diretor-name">${d.nome}</div>
      <div class="diretor-role">${d.role}</div>
      <div class="dir-stats">${d.stats.map(s=>`<span class="dir-stat">${s}</span>`).join('')}</div>
      <div class="diretor-meta">Meta: ${d.meta||'—'}</div>
      <div style="display:flex;gap:8px;margin-top:12px">
        <button class="btn-conversar" style="flex:1" onclick="openChat(${i})">💬 Conversar</button>
        <button class="btn-outline" style="font-size:11px;padding:6px 10px;flex-shrink:0" onclick="openDiretorModal(${i})" title="Editar">✏️</button>
      </div>
    </div>`).join('');
}
function avatarSVG(c){return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="18" r="11" fill="${c}" opacity="0.9"/><path d="M12 58 Q12 38 32 38 Q52 38 52 58Z" fill="${c}" opacity="0.85"/><path d="M29 38 L32 44 L35 38 L33 36 L31 36Z" fill="white" opacity="0.65"/><path d="M32 38 L22 44 L24 58 L32 50Z" fill="${c}" opacity="0.5"/><path d="M32 38 L42 44 L40 58 L32 50Z" fill="${c}" opacity="0.5"/></svg>`;}
function openDiretorModal(i){const d=diretores[i];document.getElementById('dir-edit-idx').value=i;document.getElementById('dir-modal-title').textContent='EDITAR — '+d.dept;document.getElementById('dir-nome').value=d.nome;document.getElementById('dir-dept').value=d.dept;document.getElementById('dir-resp').value=d.resp||'';document.getElementById('dir-meta').value=d.meta||'';document.getElementById('modal-dir-overlay').classList.add('open');}
function saveDiretor(){const i=parseInt(document.getElementById('dir-edit-idx').value);diretores[i].nome=document.getElementById('dir-nome').value;diretores[i].resp=document.getElementById('dir-resp').value;diretores[i].meta=document.getElementById('dir-meta').value;saveDiretoresData();renderDiretores();document.getElementById('modal-dir-overlay').classList.remove('open');showToast('✅ Diretor atualizado!');}

// ═══════════════════════════════════════════════════
// VENDAS & COMISSÕES
// ═══════════════════════════════════════════════════
let vendas = JSON.parse(localStorage.getItem('vv_vendas') || '[]');
let editingVndId = null;

function saveVendasData(){ localStorage.setItem('vv_vendas', JSON.stringify(vendas)); }

function calcComissaoVeiculo(){
  const preco = parseFloat(document.getElementById('v-preco').value)||0;
  let com = 0;
  if(preco < 100000) com = 500;
  else if(preco < 200000) com = 600;
  else com = 700;
  document.getElementById('v-com-veiculo').value = com;
  calcTotalComissao();
}

function calcComissaoFin(){
  const vf  = parseFloat(document.getElementById('v-val-fin').value)||0;
  const pct = parseFloat(document.getElementById('v-pct-fin').value);
  if(!vf || isNaN(pct) || pct === 0){
    document.getElementById('v-com-fin').value='0.00';
    document.getElementById('v-formula').value= pct===0 ? 'Retorno 0% — sem comissão de financiamento' : '';
    calcTotalComissao(); return;
  }
  // Fórmula correta:
  // X = Valor Financiado × % Retorno
  // Y = X − 27,2%  →  Y = X × (1 − 0.272)  →  Y = X × 0.728
  // Comissão = Y × 20%
  const X   = vf * (pct / 100);
  const Y   = X * 0.728;           // X - 27,2%
  const com = Y * 0.20;            // 20% de Y
  document.getElementById('v-com-fin').value = com.toFixed(2);
  document.getElementById('v-formula').value =
    `VF×${pct}%=R$${X.toFixed(2)} − 27,2%=R$${Y.toFixed(2)} × 20%=R$${com.toFixed(2)}`;
  calcTotalComissao();
}

function calcTotalComissao(){
  const cv  = parseFloat(document.getElementById('v-com-veiculo').value)||0;
  const cf  = parseFloat(document.getElementById('v-com-fin').value)||0;
  const tot = cv + cf;
  document.getElementById('v-total-display').textContent = 'R$ ' + tot.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
}

function toggleFinanciamento(){
  const pag = document.getElementById('v-pagamento').value;

  // Financiamento block — só aparece se Financiamento
  const blocoFin = document.getElementById('bloco-financiamento');
  blocoFin.style.display = pag === 'Financiamento' ? 'block' : 'none';
  if(pag !== 'Financiamento'){
    // Limpa TODOS os campos de financiamento e zera retorno
    document.getElementById('v-val-fin').value   = '';
    document.getElementById('v-pct-fin').value   = '0';
    document.getElementById('v-com-fin').value   = '';
    document.getElementById('v-formula').value   = '';
    calcTotalComissao();
  }

  // Troca + Dinheiro block
  const blocoTroca = document.getElementById('bloco-troca');
  blocoTroca.style.display = pag === 'Troca + Dinheiro' ? 'block' : 'none';
  if(pag !== 'Troca + Dinheiro'){
    ['v-troca-veiculo','v-troca-placa','v-troca-valor','v-troca-dinheiro'].forEach(id=>{
      document.getElementById(id).value='';
    });
    const rt = document.getElementById('resumo-troca');
    if(rt) rt.style.display='none';
  }
}

function calcResumoTroca(){
  const tv = parseFloat(document.getElementById('v-troca-valor').value)||0;
  const td = parseFloat(document.getElementById('v-troca-dinheiro').value)||0;
  const res = document.getElementById('resumo-troca');
  if(tv||td){
    res.style.display='block';
    document.getElementById('rt-troca').textContent   = 'R$ '+tv.toLocaleString('pt-BR');
    document.getElementById('rt-dinheiro').textContent= 'R$ '+td.toLocaleString('pt-BR');
    document.getElementById('rt-total').textContent   = 'R$ '+(tv+td).toLocaleString('pt-BR');
  } else { res.style.display='none'; }
}

function filtrarClientesVenda(){
  const q = document.getElementById('vnd-cli-busca').value.toLowerCase();
  const res = document.getElementById('vnd-cli-resultados');
  if(!q){ res.innerHTML=''; return; }
  const matches = clientes.filter(c=>c.nome.toLowerCase().includes(q)||(c.telefone||'').includes(q)).slice(0,5);
  if(matches.length===0){ res.innerHTML='<div style="font-size:12px;color:var(--text3);padding:4px">Nenhum cliente encontrado.</div>'; return; }
  res.innerHTML = matches.map(c=>`
    <div onclick="preencherClienteVenda(${c.id})" style="padding:7px 10px;background:var(--surface);border:1px solid var(--border);border-radius:6px;margin-top:4px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;transition:all .15s"
      onmouseover="this.style.borderColor='var(--accent)';this.style.background='var(--accent-dim)'"
      onmouseout="this.style.borderColor='var(--border)';this.style.background='var(--surface)'">
      <div>
        <div style="font-weight:600;font-size:13px">${c.nome}</div>
        <div style="font-size:11px;color:var(--text3)">${c.veiculo||'—'} · ${c.telefone}</div>
      </div>
      <span style="font-size:11px;color:var(--accent);font-weight:600">Selecionar →</span>
    </div>`).join('');
}

function preencherClienteVenda(id){
  const c = clientes.find(x=>x.id===id); if(!c) return;
  document.getElementById('v-nome').value    = c.nome;
  document.getElementById('v-telefone').value= c.telefone||'';
  document.getElementById('v-cidade').value  = c.cidade||'';
  document.getElementById('v-veiculo').value = c.veiculo||'';
  document.getElementById('v-preco').value   = c.preco||'';
  document.getElementById('v-pagamento').value = c.pagamento||'À vista';
  document.getElementById('v-obs').value     = c.obs||'';
  calcComissaoVeiculo();
  toggleFinanciamento();
  document.getElementById('vnd-cli-resultados').innerHTML='';
  document.getElementById('vnd-cli-busca').value='';
  showToast('✅ Dados do cliente importados!');
}

function openVendaModal(id){
  editingVndId = id||null;
  document.getElementById('modal-vnd-overlay').classList.add('open');
  document.getElementById('modal-vnd-title').textContent = id ? 'EDITAR VENDA' : 'NOVA VENDA';
  // Reset search fields
  document.getElementById('vnd-cli-busca').value='';
  document.getElementById('vnd-cli-resultados').innerHTML='';
  if(document.getElementById('vnd-est-busca')) document.getElementById('vnd-est-busca').value='';
  if(document.getElementById('vnd-est-resultados')) document.getElementById('vnd-est-resultados').innerHTML='';
  if(id){
    const v=vendas.find(x=>x.id===id);
    ['nome','telefone','cidade','veiculo','obs'].forEach(f=>document.getElementById('v-'+f).value=v[f]||'');
    document.getElementById('v-preco').value=v.preco||'';
    document.getElementById('v-pagamento').value=v.pagamento||'À vista';
    document.getElementById('v-data').value=v.data||'';
    document.getElementById('v-com-veiculo').value=v.comVeiculo||'';
    document.getElementById('v-val-fin').value=v.valFin||'';
    document.getElementById('v-pct-fin').value=String(v.pctFin||'0');
    document.getElementById('v-com-fin').value=v.comFin||'';
    document.getElementById('v-formula').value=v.formula||'';
    document.getElementById('v-troca-veiculo').value=v.trocaVeiculo||'';
    document.getElementById('v-troca-placa').value=v.trocaPlaca||'';
    document.getElementById('v-troca-valor').value=v.trocaValor||'';
    document.getElementById('v-troca-dinheiro').value=v.trocaDinheiro||'';
    document.getElementById('vnd-edit-id').value=v.id;
    toggleFinanciamento();
    calcTotalComissao();
    calcResumoTroca();
  } else {
    ['nome','telefone','cidade','veiculo','obs','preco','com-veiculo','val-fin','com-fin','formula',
     'troca-veiculo','troca-placa','troca-valor','troca-dinheiro'].forEach(f=>document.getElementById('v-'+f).value='');
    document.getElementById('v-pagamento').value='À vista';
    document.getElementById('v-pct-fin').value='0';
    document.getElementById('v-data').value=new Date().toISOString().split('T')[0];
    document.getElementById('vnd-edit-id').value='';
    document.getElementById('bloco-financiamento').style.display='none';
    document.getElementById('bloco-troca').style.display='none';
    document.getElementById('resumo-troca').style.display='none';
    document.getElementById('v-total-display').textContent='R$ 0,00';
  }
}

function closeVendaModal(){ document.getElementById('modal-vnd-overlay').classList.remove('open'); }

function saveVenda(){
  const nome=document.getElementById('v-nome').value.trim();
  if(!nome){ showToast('⚠️ Nome do cliente obrigatório!'); return; }
  const id=editingVndId||Date.now();
  const v={
    id, nome,
    telefone: document.getElementById('v-telefone').value,
    cidade:   document.getElementById('v-cidade').value,
    veiculo:  document.getElementById('v-veiculo').value,
    preco:    parseFloat(document.getElementById('v-preco').value)||0,
    pagamento:document.getElementById('v-pagamento').value,
    data:     document.getElementById('v-data').value,
    obs:      document.getElementById('v-obs').value,
    comVeiculo: parseFloat(document.getElementById('v-com-veiculo').value)||0,
    valFin:   parseFloat(document.getElementById('v-val-fin').value)||0,
    pctFin:   parseFloat(document.getElementById('v-pct-fin').value)||0,
    comFin:   parseFloat(document.getElementById('v-com-fin').value)||0,
    formula:  document.getElementById('v-formula').value,
    trocaVeiculo: document.getElementById('v-troca-veiculo').value,
    trocaPlaca:   document.getElementById('v-troca-placa').value,
    trocaValor:   parseFloat(document.getElementById('v-troca-valor').value)||0,
    trocaDinheiro:parseFloat(document.getElementById('v-troca-dinheiro').value)||0,
  };
  if(editingVndId){ vendas[vendas.findIndex(x=>x.id===editingVndId)]=v; showToast('✅ Venda atualizada!'); }
  else { vendas.push(v); showToast('✅ Venda registrada!'); }
  saveVendasData(); closeVendaModal(); renderVendas();
}

function initVendasPage(){
  const now = new Date();
  const selMes = document.getElementById('vnd-filter-mes');
  const selAno = document.getElementById('vnd-filter-ano');
  // Populate years
  const anos = [...new Set(vendas.map(v=>v.data?.split('-')[0]).filter(Boolean))];
  const anoAtual = String(now.getFullYear());
  if(!anos.includes(anoAtual)) anos.push(anoAtual);
  anos.sort((a,b)=>b-a);
  selAno.innerHTML = anos.map(a=>`<option value="${a}" ${a===anoAtual?'selected':''}>${a}</option>`).join('');
  selMes.value = now.getMonth();
  renderVendas();
}

function renderVendas(){
  const mes = parseInt(document.getElementById('vnd-filter-mes').value);
  const ano = document.getElementById('vnd-filter-ano').value;
  const q   = (document.getElementById('vnd-search')?.value||'').toLowerCase();

  let f = vendas.filter(v=>{
    if(!v.data) return false;
    const [y,m] = v.data.split('-');
    return parseInt(m)-1 === mes && y === ano;
  }).filter(v=>!q||v.nome.toLowerCase().includes(q)||(v.veiculo||'').toLowerCase().includes(q));

  // Stats
  const totalVnd   = f.length;
  const receita    = f.reduce((s,v)=>s+(v.preco||0),0);
  const comVeiculo = f.reduce((s,v)=>s+(v.comVeiculo||0),0);
  const comFin     = f.reduce((s,v)=>s+(v.comFin||0),0);
  const comTotal   = comVeiculo + comFin;
  document.getElementById('vnd-total').textContent     = totalVnd;
  document.getElementById('vnd-receita').textContent   = 'R$'+Math.round(receita/1000)+'k';
  document.getElementById('vnd-com-veiculo').textContent= 'R$'+comVeiculo.toLocaleString('pt-BR');
  document.getElementById('vnd-com-fin').textContent   = 'R$'+comFin.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
  document.getElementById('vnd-com-total').textContent = 'R$'+comTotal.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});

  const tb = document.getElementById('vendas-tbody'), em = document.getElementById('empty-vendas');
  if(f.length===0){ tb.innerHTML=''; em.style.display='block'; return; } em.style.display='none';
  tb.innerHTML = f.sort((a,b)=>(b.data||'').localeCompare(a.data||'')).map(v=>{
    const dataFmt = v.data ? new Date(v.data+'T00:00:00').toLocaleDateString('pt-BR') : '—';
    const comTotal = (v.comVeiculo||0)+(v.comFin||0);
    const faixaTag = v.preco<100000?'tag-warm':v.preco<200000?'tag-cold':'tag-green';
    const trocaInfo = v.pagamento==='Troca + Dinheiro' && v.trocaVeiculo
      ? `<div style="font-size:10px;color:var(--yellow);margin-top:2px">🔄 ${v.trocaVeiculo}${v.trocaPlaca?' · '+v.trocaPlaca:''} — R$${(v.trocaValor||0).toLocaleString('pt-BR')}</div>` : '';
    return `<tr>
      <td><div class="lead-name">${v.nome}</div></td>
      <td><div class="lead-phone">${v.telefone||'—'}</div></td>
      <td style="color:var(--text2)">${v.cidade||'—'}</td>
      <td><div class="lead-veiculo" title="${v.veiculo}">${v.veiculo||'—'}</div></td>
      <td style="font-weight:600;color:var(--blue)"><span class="tag ${faixaTag}" style="font-size:12px">R$ ${(v.preco||0).toLocaleString('pt-BR')}</span></td>
      <td><span class="tag ${v.pagamento==='À vista'?'tag-green':v.pagamento==='Financiamento'?'tag-cold':'tag-warm'}">${v.pagamento||'—'}</span>${trocaInfo}</td>
      <td style="font-weight:600;color:var(--accent)">R$ ${(v.comVeiculo||0).toLocaleString('pt-BR')}</td>
      <td style="color:var(--text2);font-family:'JetBrains Mono';font-size:11px">${v.valFin?'R$ '+v.valFin.toLocaleString('pt-BR'):'—'}</td>
      <td style="color:var(--text2)">${v.pctFin?v.pctFin+'%':'—'}</td>
      <td style="font-weight:600;color:var(--purple)">R$ ${(v.comFin||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
      <td><strong style="color:var(--accent);font-size:14px">R$ ${comTotal.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></td>
      <td style="color:var(--text3);font-family:'JetBrains Mono';font-size:11px">${dataFmt}</td>
      <td><div class="action-btns">
        <button class="action-btn" onclick="openVendaModal(${v.id})">✏️</button>
        <button class="action-btn danger" onclick="deleteVenda(${v.id})">🗑</button>
      </div></td>
    </tr>`;
  }).join('');
}

function deleteVenda(id){ if(!confirm('Remover esta venda?'))return; vendas=vendas.filter(x=>x.id!==id); saveVendasData(); renderVendas(); showToast('🗑 Venda removida.'); }

function exportVendasCSV(){
  const h=['Cliente','Telefone','Cidade','Veículo','Preço','Pagamento','Com.Veículo','Val.Financiado','%Retorno','Com.Financ.','Total Comissão','Troca Veículo','Troca Placa','Troca Valor','Troca Dinheiro','Data','Obs'];
  const r=vendas.map(v=>[v.nome,v.telefone||'',v.cidade||'',v.veiculo||'',v.preco||0,v.pagamento||'',v.comVeiculo||0,v.valFin||0,v.pctFin||0,v.comFin||0,(v.comVeiculo||0)+(v.comFin||0),v.trocaVeiculo||'',v.trocaPlaca||'',v.trocaValor||0,v.trocaDinheiro||0,v.data||'',v.obs||''].map(x=>`"${x}"`).join(','));
  const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,\uFEFF'+encodeURIComponent([h.join(','),...r].join('\n'));a.download='vendas-victor.csv';a.click();showToast('📥 CSV exportado!');
}

// ═══════════════════════════════════════════════════
// ESTOQUE DE VEÍCULOS
// ═══════════════════════════════════════════════════
let estoque = JSON.parse(localStorage.getItem('vv_estoque') || '[]');
let editingEstId = null;
let fotosPendentes = []; // array de {name, dataUrl}

function saveEstoqueData(){ localStorage.setItem('vv_estoque', JSON.stringify(estoque)); }

// ─── Fotos handling ───
function handleFotoSelect(files){
  const arr = Array.from(files);
  const available = 15 - fotosPendentes.length;
  if(available <= 0){ showToast('⚠️ Limite de 15 fotos atingido!'); return; }
  const toAdd = arr.slice(0, available);
  toAdd.forEach(file=>{
    const reader = new FileReader();
    reader.onload = e=>{
      fotosPendentes.push({ name: file.name, dataUrl: e.target.result });
      renderFotosPreview();
    };
    reader.readAsDataURL(file);
  });
  if(arr.length > available) showToast(`⚠️ Apenas ${available} fotos adicionadas (limite 15).`);
}

function handleFotoDrop(e){
  e.preventDefault();
  e.currentTarget.style.borderColor='var(--border2)';
  handleFotoSelect(e.dataTransfer.files);
}

// ─── Documentos PDF handling ───
let docsPendentes = []; // array de {name, dataUrl}

function handleDocSelect(files){
  const arr = Array.from(files);
  arr.forEach(file=>{
    if(file.type!=='application/pdf'){ showToast('⚠️ Apenas PDFs são permitidos.'); return; }
    const reader = new FileReader();
    reader.onload = e=>{
      docsPendentes.push({ name: file.name, dataUrl: e.target.result });
      renderDocsPreview();
    };
    reader.readAsDataURL(file);
  });
}

function renderDocsPreview(){
  const container = document.getElementById('e-docs-preview');
  if(!container) return;
  container.innerHTML = docsPendentes.map((d,i)=>`
    <div style="display:flex;align-items:center;gap:8px;background:var(--surface2);border:1px solid var(--border);border-radius:7px;padding:8px 12px">
      <span style="font-size:18px;flex-shrink:0">📄</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:12px;font-weight:600;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d.name}</div>
        <div style="font-size:10px;color:var(--text3)">PDF</div>
      </div>
      <button onclick="abrirDoc(${i})" style="background:var(--blue-bg);color:var(--blue);border:1px solid var(--blue-border);border-radius:5px;padding:3px 8px;font-size:11px;cursor:pointer">Ver</button>
      <button onclick="removeDoc(${i})" style="background:var(--red-bg);color:var(--red);border:1px solid var(--red-border);border-radius:5px;padding:3px 7px;font-size:11px;cursor:pointer">✕</button>
    </div>`).join('');
}

function abrirDoc(i){
  const d = docsPendentes[i];
  const w = window.open(); w.document.write(`<embed src="${d.dataUrl}" width="100%" height="100%" type="application/pdf">`);
}
function removeDoc(i){ docsPendentes.splice(i,1); renderDocsPreview(); }

function renderFotosPreview(){
  const container = document.getElementById('e-fotos-preview');
  const count     = document.getElementById('e-fotos-count');
  container.innerHTML = fotosPendentes.map((f,i)=>`
    <div style="position:relative;width:80px;height:80px;border-radius:7px;overflow:hidden;border:1px solid var(--border)">
      <img src="${f.dataUrl}" style="width:100%;height:100%;object-fit:cover">
      <button onclick="removeFoto(${i})" style="position:absolute;top:2px;right:2px;background:rgba(220,38,38,.85);color:#fff;border:none;border-radius:4px;width:18px;height:18px;font-size:11px;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1">✕</button>
    </div>`).join('');
  count.textContent = `${fotosPendentes.length}/15 fotos carregadas`;
}

function removeFoto(i){
  fotosPendentes.splice(i,1);
  renderFotosPreview();
}

// ─── Modal ───
function openEstoqueModal(id){
  editingEstId = id||null;
  fotosPendentes = [];
  docsPendentes  = [];
  document.getElementById('modal-est-overlay').classList.add('open');
  document.getElementById('modal-est-title').textContent = id ? 'EDITAR VEÍCULO' : 'NOVO VEÍCULO';
  document.getElementById('e-fotos-input').value='';
  if(document.getElementById('e-docs-input')) document.getElementById('e-docs-input').value='';
  renderFotosPreview();
  renderDocsPreview();

  if(id){
    const v = estoque.find(x=>x.id===id);
    ['nome','ano','cor','placa','obs'].forEach(f=>document.getElementById('e-'+f).value=v[f]||'');
    document.getElementById('e-km').value          = v.km||'';
    document.getElementById('e-status').value      = v.status||'Disponível';
    document.getElementById('e-custo').value        = v.custo||'';
    document.getElementById('e-anuncio').value      = v.anuncio||'';
    document.getElementById('e-combustivel').value  = v.combustivel||'';
    document.getElementById('e-quantidade').value   = v.quantidade||1;
    document.getElementById('e-entrada').value      = v.entrada||'';
    document.getElementById('est-edit-id').value    = v.id;
    // FIPE
    fotosPendentes = (v.fotos||[]).slice();
    docsPendentes  = (v.docs||[]).slice();
    renderFotosPreview();
    renderDocsPreview();
  } else {
    ['nome','ano','cor','placa','obs','km','custo','anuncio'].forEach(f=>{
      const el = document.getElementById('e-'+f);
      if(el) el.value='';
    });
    document.getElementById('e-status').value      = 'Disponível';
    document.getElementById('e-combustivel').value = '';
    document.getElementById('e-quantidade').value  = 1;
    document.getElementById('e-entrada').value     = new Date().toISOString().split('T')[0];
    document.getElementById('est-edit-id').value   = '';
    document.getElementById('e-fipe-valor').value  = '';
    document.getElementById('e-fipe-codigo').value = '';
    document.getElementById('e-fipe-busca').value  = '';
    document.getElementById('e-fipe-selecionado').style.display = 'none';
    document.getElementById('e-fipe-resultados').innerHTML = '';
  }
}

function closeEstoqueModal(){
  document.getElementById('modal-est-overlay').classList.remove('open');
  fotosPendentes=[];
  docsPendentes=[];
}

function saveEstoque(){
  const nome = document.getElementById('e-nome').value.trim();
  if(!nome){ showToast('⚠️ Nome do veículo obrigatório!'); return; }
  const id = editingEstId||Date.now();
  const v = {
    id, nome,
    ano:         document.getElementById('e-ano').value,
    cor:         document.getElementById('e-cor').value,
    combustivel: document.getElementById('e-combustivel').value,
    km:          parseFloat(document.getElementById('e-km').value)||0,
    quantidade:  parseInt(document.getElementById('e-quantidade').value)||1,
    placa:       document.getElementById('e-placa').value.toUpperCase(),
    status:      document.getElementById('e-status').value,
    entrada:     document.getElementById('e-entrada').value,
    custo:       parseFloat(document.getElementById('e-custo').value)||0,
    anuncio:     parseFloat(document.getElementById('e-anuncio').value)||0,
    obs:         document.getElementById('e-obs').value,
    fotos:       fotosPendentes.slice(),
    docs:        docsPendentes.slice()
  };
  if(editingEstId){ estoque[estoque.findIndex(x=>x.id===editingEstId)]=v; showToast('✅ Veículo atualizado!'); }
  else { estoque.push(v); showToast('✅ Veículo adicionado ao estoque!'); }
  saveEstoqueData(); closeEstoqueModal(); renderEstoque();
}

function deleteEstoque(id){
  if(!confirm('Remover este veículo do estoque?'))return;
  estoque=estoque.filter(x=>x.id!==id);
  saveEstoqueData(); renderEstoque(); showToast('🗑 Veículo removido.');
}

// ─── Render ───
function renderEstoque(){
  const q     = (document.getElementById('est-search')?.value||'').toLowerCase();
  const fSt   = document.getElementById('est-filter-status')?.value||'ativo';
  const ordem = document.getElementById('est-filter-ordem')?.value||'';
  const today = new Date();

  // Filter
  let f = estoque.filter(v=>{
    const matchQ = !q||(v.nome||'').toLowerCase().includes(q)||(v.placa||'').toLowerCase().includes(q)||(v.cor||'').toLowerCase().includes(q)||(v.combustivel||'').toLowerCase().includes(q);
    let matchS;
    if(fSt==='ativo')    matchS = v.status!=='Vendido';
    else if(fSt==='')    matchS = true;
    else                 matchS = v.status===fSt;
    return matchQ && matchS;
  });

  // Sorting by value or days
  if(ordem==='valor-asc')  f.sort((a,b)=>(a.anuncio||0)-(b.anuncio||0));
  if(ordem==='valor-desc') f.sort((a,b)=>(b.anuncio||0)-(a.anuncio||0));
  if(ordem==='dias-asc')   f.sort((a,b)=>{ const da=a.entrada?Math.floor((today-new Date(a.entrada+'T00:00:00'))/86400000):999,db=b.entrada?Math.floor((today-new Date(b.entrada+'T00:00:00'))/86400000):999; return da-db; });
  if(ordem==='dias-desc')  f.sort((a,b)=>{ const da=a.entrada?Math.floor((today-new Date(a.entrada+'T00:00:00'))/86400000):0,db=b.entrada?Math.floor((today-new Date(b.entrada+'T00:00:00'))/86400000):0; return db-da; });

  // Stats (always based on full estoque)
  document.getElementById('est-disponivel').textContent = estoque.filter(v=>v.status==='Disponível').length;
  document.getElementById('est-reservado').textContent  = estoque.filter(v=>v.status==='Reservado').length;
  document.getElementById('est-vendido').textContent    = estoque.filter(v=>v.status==='Vendido').length;
  const totalAnuncio = estoque.filter(v=>v.status!=='Vendido').reduce((s,v)=>s+(v.anuncio||0),0);
  const totalCusto   = estoque.filter(v=>v.status!=='Vendido').reduce((s,v)=>s+(v.custo||0),0);
  document.getElementById('est-total-anuncio').textContent = 'R$'+Math.round(totalAnuncio/1000)+'k';
  document.getElementById('est-total-custo').textContent   = 'R$'+Math.round(totalCusto/1000)+'k';

  const grid = document.getElementById('estoque-grid');
  const empty= document.getElementById('empty-estoque');

  if(f.length===0){
    grid.innerHTML=''; empty.style.display='block'; return;
  }
  empty.style.display='none';

  const statusColor  = {'Disponível':'var(--green)','Reservado':'var(--yellow)','Vendido':'var(--blue)'};
  const statusBg     = {'Disponível':'var(--green-bg)','Reservado':'var(--yellow-bg)','Vendido':'var(--blue-bg)'};
  const statusBorder = {'Disponível':'var(--green-border)','Reservado':'var(--yellow-border)','Vendido':'var(--blue-border)'};
  const combEmoji    = {'Flex':'⛽','Gasolina':'⛽','Diesel':'🛢️','Híbrido':'🔋','Elétrico':'⚡'};

  const buildCard = (v)=>{
    const foto = v.fotos&&v.fotos.length>0 ? v.fotos[0].dataUrl : null;
    const margem    = (v.anuncio&&v.custo) ? v.anuncio-v.custo : null;
    const margemPct = (margem!==null&&v.custo) ? ((margem/v.custo)*100).toFixed(1) : null;
    let diasEstoque = null;
    if(v.entrada){
      const entrada = new Date(v.entrada+'T00:00:00');
      diasEstoque = Math.floor((today - entrada) / 86400000);
    }
    const diasColor = diasEstoque===null?'var(--text3)':diasEstoque<=30?'var(--green)':diasEstoque<=60?'var(--yellow)':'var(--red)';
    const hasDocs = v.docs&&v.docs.length>0;

    return `
    <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;overflow:hidden;transition:box-shadow .2s,transform .2s;box-shadow:0 1px 4px rgba(0,0,0,.04)"
      onmouseover="this.style.boxShadow='0 6px 22px rgba(0,0,0,.1)';this.style.transform='translateY(-2px)'"
      onmouseout="this.style.boxShadow='0 1px 4px rgba(0,0,0,.04)';this.style.transform='none'">

      <div style="position:relative;height:185px;background:var(--surface2);overflow:hidden;cursor:pointer" onclick="openGaleria(${v.id})">
        ${foto?`<img src="${foto}" style="width:100%;height:100%;object-fit:cover">`:
        `<div style="height:100%;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px"><span style="font-size:40px">🚗</span><span style="font-size:11px;color:var(--text3)">Sem fotos</span></div>`}
        <div style="position:absolute;top:10px;left:10px;background:${statusBg[v.status]};color:${statusColor[v.status]};border:1px solid ${statusBorder[v.status]};border-radius:20px;padding:3px 10px;font-size:11px;font-weight:700">${v.status}</div>
        ${(v.quantidade||1)>1?`<div style="position:absolute;top:10px;right:10px;background:rgba(0,0,0,.7);color:#fff;border-radius:20px;padding:3px 9px;font-size:11px;font-weight:700">×${v.quantidade}</div>`:''}
        <div style="position:absolute;bottom:8px;right:8px;display:flex;gap:4px">
          ${v.fotos&&v.fotos.length>0?`<div style="background:rgba(0,0,0,.6);color:#fff;border-radius:20px;padding:3px 8px;font-size:10px">📷 ${v.fotos.length}</div>`:''}
          ${hasDocs?`<div style="background:rgba(37,99,235,.8);color:#fff;border-radius:20px;padding:3px 8px;font-size:10px">📄 ${v.docs.length}</div>`:''}
        </div>
        ${diasEstoque!==null?`<div style="position:absolute;bottom:8px;left:8px;background:rgba(0,0,0,.65);color:${diasColor};border-radius:20px;padding:3px 8px;font-size:10px;font-weight:700">📅 ${diasEstoque}d</div>`:''}
      </div>

      <div style="padding:13px 15px">
        <div style="font-weight:700;font-size:15px;color:var(--text);margin-bottom:1px;line-height:1.3">${v.nome}</div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:9px;display:flex;flex-wrap:wrap;gap:4px;align-items:center">
          ${v.ano?`<span>${v.ano}</span>`:''} ${v.cor?`<span>· ${v.cor}</span>`:''} ${v.placa?`<span>· ${v.placa}</span>`:''}
          ${v.combustivel?`<span style="background:var(--surface2);border:1px solid var(--border);border-radius:20px;padding:1px 7px;font-size:10px;font-weight:600">${combEmoji[v.combustivel]||'⛽'} ${v.combustivel}</span>`:''}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-bottom:9px">
          <div style="background:var(--surface2);border:1px solid var(--border);border-radius:7px;padding:7px 9px">
            <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px">KM</div>
            <div style="font-size:12px;font-weight:600;margin-top:1px">${v.km?v.km.toLocaleString('pt-BR')+'km':'—'}</div>
          </div>
          <div style="background:var(--surface2);border:1px solid var(--border);border-radius:7px;padding:7px 9px">
            <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px">Qtd.</div>
            <div style="font-size:12px;font-weight:600;margin-top:1px">${v.quantidade||1} un.</div>
          </div>
          <div style="background:var(--surface2);border:1px solid var(--border);border-radius:7px;padding:7px 9px">
            <div style="font-size:9px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.6px">Anúncio</div>
            <div style="font-size:12px;font-weight:700;color:var(--accent);margin-top:1px">${v.anuncio?'R$'+Math.round(v.anuncio/1000)+'k':'—'}</div>
          </div>
        </div>

        ${margem!==null?`<div style="font-size:11px;color:${margem>=0?'var(--green)':'var(--red)'};margin-bottom:7px">
          ${margem>=0?'📈':'📉'} Margem: <strong>R$ ${margem.toLocaleString('pt-BR')}</strong> <span style="color:var(--text3)">(${margemPct}%)</span>
        </div>`:''}

        ${v.obs?`<div style="font-size:12px;color:var(--text2);border-left:2px solid var(--border2);padding-left:8px;margin-bottom:9px;line-height:1.5">${v.obs.length>75?v.obs.slice(0,75)+'…':v.obs}</div>`:''}

        ${hasDocs?`<div style="margin-bottom:8px;display:flex;gap:5px;flex-wrap:wrap">${v.docs.map((d,i)=>`<button onclick="abrirDocEstoque(${v.id},${i})" style="background:var(--blue-bg);color:var(--blue);border:1px solid var(--blue-border);border-radius:5px;padding:3px 8px;font-size:10px;cursor:pointer">📄 ${d.name.length>15?d.name.slice(0,15)+'…':d.name}</button>`).join('')}</div>`:''}

        <!-- Ações -->
        <div style="display:flex;gap:6px;margin-bottom:6px">
          ${v.status!=='Vendido'?`<button onclick="abrirModalWhatsApp(${v.id})" style="flex:1;background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;border:none;border-radius:7px;font-size:12px;font-weight:700;padding:8px 6px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px"
            onmouseover="this.style.opacity='.88'" onmouseout="this.style.opacity='1'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.118 1.532 5.845L.057 23.571a.5.5 0 0 0 .612.612l5.748-1.505A11.946 11.946 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.93 0-3.735-.518-5.287-1.42l-.379-.222-3.932 1.029 1.043-3.814-.247-.394A9.951 9.951 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
            Compartilhar
          </button>`:''}
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn-outline" style="font-size:11px;padding:5px 8px;flex:1;justify-content:center" onclick="openEstoqueModal(${v.id})">✏️ Editar</button>
          ${v.status==='Vendido'?`<button class="btn-outline" style="font-size:11px;padding:5px 8px;color:var(--green);border-color:var(--green)" onclick="reativarEstoque(${v.id})" title="Mover para Disponível">↩️ Reabrir</button>`:''}
          <button class="btn-outline" style="font-size:11px;padding:5px 8px;color:var(--red);border-color:var(--red)" onclick="deleteEstoque(${v.id})">🗑</button>
        </div>
      </div>
    </div>`;
  };

  grid.innerHTML = f.map(v=>buildCard(v)).join('');
}

function abrirDocEstoque(veiculoId, docIdx){
  const v = estoque.find(x=>x.id===veiculoId);
  if(!v||!v.docs||!v.docs[docIdx]) return;
  const d = v.docs[docIdx];
  const w = window.open(); w.document.write(`<embed src="${d.dataUrl}" width="100%" height="100%" type="application/pdf">`);
}

function reativarEstoque(id){
  const v = estoque.find(x=>x.id===id); if(!v) return;
  v.status='Disponível';
  saveEstoqueData(); renderEstoque();
  showToast('✅ Veículo desarquivado — voltou para Disponível!');
}

// Filtrar por clique nos cards de stats
function filtrarEstoquePor(status){
  const sel = document.getElementById('est-filter-status');
  if(!sel) return;
  if(sel.value === status){
    sel.value = 'ativo';
  } else {
    sel.value = status; // 'Disponível', 'Reservado', or 'Vendido'
  }
  renderEstoque();
}



// ─── Galeria de fotos ───
function openGaleria(id){
  const v = estoque.find(x=>x.id===id);
  if(!v||!v.fotos||v.fotos.length===0){ showToast('Nenhuma foto disponível.'); return; }
  let idx=0;
  const overlay = document.createElement('div');
  overlay.id='galeria-overlay';
  overlay.style.cssText='position:fixed;inset:0;z-index:900;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px';
  const renderImg = ()=>{
    overlay.innerHTML=`
      <div style="position:relative;max-width:90vw;max-height:78vh">
        <img src="${v.fotos[idx].dataUrl}" style="max-width:90vw;max-height:78vh;object-fit:contain;border-radius:8px">
        <div style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,.6);color:#fff;border-radius:20px;padding:4px 10px;font-size:12px">${idx+1}/${v.fotos.length}</div>
      </div>
      <div style="display:flex;gap:12px;align-items:center">
        ${idx>0?`<button onclick="galeraNav(-1)" style="background:var(--accent);color:#fff;border:none;padding:8px 18px;border-radius:7px;cursor:pointer;font-size:13px">← Anterior</button>`:'<div style="width:90px"></div>'}
        <span style="color:#fff;font-size:13px">${v.nome}</span>
        ${idx<v.fotos.length-1?`<button onclick="galeraNav(1)" style="background:var(--accent);color:#fff;border:none;padding:8px 18px;border-radius:7px;cursor:pointer;font-size:13px">Próxima →</button>`:'<div style="width:90px"></div>'}
      </div>
      <button onclick="document.getElementById('galeria-overlay').remove()" style="color:#fff;background:transparent;border:1px solid rgba(255,255,255,.3);padding:6px 16px;border-radius:6px;cursor:pointer;font-size:12px">✕ Fechar</button>`;
    window.__galeriaNav=(d)=>{ idx=Math.max(0,Math.min(v.fotos.length-1,idx+d)); renderImg(); };
  };
  window.galeraNav=(d)=>window.__galeriaNav(d);
  renderImg();
  document.body.appendChild(overlay);
  overlay.onclick=e=>{ if(e.target===overlay) overlay.remove(); };
}

// ─── Modal de compartilhamento WhatsApp ───
let _wppVeiculoId = null;

function abrirModalWhatsApp(id){
  const v = estoque.find(x=>x.id===id); if(!v) return;
  _wppVeiculoId = id;

  const combEmoji = {'Flex':'⛽','Gasolina':'⛽','Diesel':'🛢️','Híbrido':'🔋','Elétrico':'⚡'};

  // Preview público (sem custo, sem dias de estoque, sem placa interna)
  const previewEl = document.getElementById('wpp-preview');
  previewEl.innerHTML = `
    <div style="display:flex;gap:12px;align-items:flex-start">
      ${v.fotos&&v.fotos.length>0
        ? `<img src="${v.fotos[0].dataUrl}" style="width:80px;height:64px;object-fit:cover;border-radius:7px;flex-shrink:0;border:1px solid var(--border)">`
        : `<div style="width:80px;height:64px;background:var(--surface3);border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0">🚗</div>`
      }
      <div>
        <div style="font-weight:700;font-size:15px;margin-bottom:3px">${v.nome}</div>
        <div style="font-size:12px;color:var(--text2);display:flex;flex-wrap:wrap;gap:6px">
          ${v.ano?`<span>📅 ${v.ano}</span>`:''}
          ${v.cor?`<span>🎨 ${v.cor}</span>`:''}
          ${v.combustivel?`<span>${combEmoji[v.combustivel]||'⛽'} ${v.combustivel}</span>`:''}
          ${v.km?`<span>📍 ${v.km.toLocaleString('pt-BR')} km</span>`:''}
        </div>
        ${v.anuncio?`<div style="font-size:16px;font-weight:700;color:var(--accent);margin-top:5px">R$ ${v.anuncio.toLocaleString('pt-BR')}</div>`:''}
      </div>
    </div>
    ${v.obs?`<div style="margin-top:10px;font-size:12px;color:var(--text2);line-height:1.6;border-top:1px solid var(--border);padding-top:9px">${v.obs}</div>`:''}
    <div style="margin-top:8px;font-size:10px;color:var(--text3);font-style:italic">✅ Informações públicas — sem dados internos (custo, dias de estoque)</div>`;

  // Fotos grid
  const fotosSection = document.getElementById('wpp-fotos-section');
  const fotosGrid    = document.getElementById('wpp-fotos-grid');
  if(v.fotos&&v.fotos.length>0){
    fotosSection.style.display='block';
    fotosGrid.innerHTML = v.fotos.map((f,i)=>`
      <div style="position:relative;cursor:pointer" title="Clique para baixar foto ${i+1}" onclick="baixarFoto('${f.dataUrl}','${v.nome.replace(/\s/g,'_')}_foto${i+1}.jpg')">
        <img src="${f.dataUrl}" style="width:72px;height:58px;object-fit:cover;border-radius:6px;border:2px solid var(--border);transition:border-color .15s"
          onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
        <div style="position:absolute;bottom:2px;right:2px;background:rgba(0,0,0,.65);color:#fff;border-radius:3px;padding:1px 4px;font-size:9px">⬇</div>
      </div>`).join('');
  } else {
    fotosSection.style.display='none';
  }

  // Mensagem gerada automaticamente
  const msg = gerarMensagemWhatsApp(v);
  document.getElementById('wpp-msg-text').value = msg;
  document.getElementById('wpp-numero').value = '';

  document.getElementById('modal-wpp-overlay').classList.add('open');
}

function gerarMensagemWhatsApp(v){
  const combEmoji = {'Flex':'⛽','Gasolina':'⛽','Diesel':'🛢️','Híbrido':'🔋','Elétrico':'⚡'};
  const linhas = [
    `🚗 *${v.nome}*`,
    '',
  ];
  if(v.ano)        linhas.push(`📅 Ano/Modelo: *${v.ano}*`);
  if(v.cor)        linhas.push(`🎨 Cor: ${v.cor}`);
  if(v.combustivel)linhas.push(`${combEmoji[v.combustivel]||'⛽'} Combustível: ${v.combustivel}`);
  if(v.km)         linhas.push(`📍 Quilometragem: ${v.km.toLocaleString('pt-BR')} km`);
  if(v.anuncio)    linhas.push(`\n💰 *Valor: R$ ${v.anuncio.toLocaleString('pt-BR')}*`);
  if(v.obs){
    linhas.push('');
    linhas.push(`📋 *Detalhes:*`);
    linhas.push(v.obs);
  }
  linhas.push('');
  linhas.push(`📲 *Entre em contato para mais informações!*`);
  linhas.push(`_Victor Veículos_`);
  return linhas.join('\n');
}

function copiarMsgWhatsApp(){
  const txt = document.getElementById('wpp-msg-text').value;
  navigator.clipboard.writeText(txt).then(()=>showToast('📋 Texto copiado! Agora cole no WhatsApp.'));
}

function compartilharWhatsApp(){
  const msg = document.getElementById('wpp-msg-text').value;
  const num = (document.getElementById('wpp-numero').value||'').replace(/\D/g,'');
  const encoded = encodeURIComponent(msg);
  const url = num ? `https://wa.me/${num}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  navigator.clipboard.writeText(msg).then(()=>{});
  window.open(url, '_blank');
  showToast('📲 WhatsApp aberto!');
}

function baixarFoto(dataUrl, filename){
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

// ─── Integração: usar veículo ao cadastrar cliente ───
function usarNoCliente(id){
  const v = estoque.find(x=>x.id===id);
  if(!v) return;
  // Abre modal cliente com veículo pré-preenchido
  openClienteModal();
  setTimeout(()=>{
    document.getElementById('c-veiculo').value = v.nome + (v.ano?' '+v.ano:'');
    document.getElementById('c-preco').value   = v.anuncio||'';
    showToast('🚗 Veículo importado para novo cliente!');
  }, 100);
  showPage('clientes');
}

// ─── Integração: preencher veículo em venda ───
function usarNaVenda(id){
  const v = estoque.find(x=>x.id===id);
  if(!v) return;
  openVendaModal();
  setTimeout(()=>{
    document.getElementById('v-veiculo').value = v.nome + (v.ano?' '+v.ano:'');
    document.getElementById('v-preco').value   = v.anuncio||'';
    calcComissaoVeiculo();
    showToast('🚗 Veículo importado para nova venda!');
  }, 100);
  showPage('vendas');
}

// ─── Integração: busca de estoque nos modais de cliente/venda ───
function filtrarEstoqueVenda(){
  const q = (document.getElementById('vnd-est-busca')?.value||'').toLowerCase();
  const res = document.getElementById('vnd-est-resultados');
  if(!res) return;
  if(!q){ res.innerHTML=''; return; }
  const matches = estoque.filter(v=>v.status==='Disponível'&&(v.nome||'').toLowerCase().includes(q)).slice(0,4);
  if(matches.length===0){ res.innerHTML='<div style="font-size:12px;color:var(--text3);padding:4px">Nenhum veículo encontrado.</div>'; return; }
  res.innerHTML = matches.map(v=>`
    <div onclick="selecionarEstoqueVenda(${v.id})" style="padding:7px 10px;background:var(--surface);border:1px solid var(--border);border-radius:6px;margin-top:4px;cursor:pointer;display:flex;align-items:center;gap:10px;transition:all .15s"
      onmouseover="this.style.borderColor='var(--accent)';this.style.background='var(--accent-dim)'"
      onmouseout="this.style.borderColor='var(--border)';this.style.background='var(--surface)'">
      ${v.fotos&&v.fotos.length>0?`<img src="${v.fotos[0].dataUrl}" style="width:40px;height:32px;object-fit:cover;border-radius:4px;flex-shrink:0">`:'<div style="width:40px;height:32px;background:var(--surface2);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">🚗</div>'}
      <div>
        <div style="font-weight:600;font-size:13px">${v.nome}${v.ano?' '+v.ano:''}</div>
        <div style="font-size:11px;color:var(--text3)">${v.cor||''}${v.km?' · '+v.km.toLocaleString('pt-BR')+'km':''} · R$ ${v.anuncio?v.anuncio.toLocaleString('pt-BR'):'—'}</div>
      </div>
      <span style="margin-left:auto;font-size:11px;color:var(--accent);font-weight:600;white-space:nowrap">Selecionar →</span>
    </div>`).join('');
}

function selecionarEstoqueVenda(id){
  const v = estoque.find(x=>x.id===id); if(!v) return;
  document.getElementById('v-veiculo').value = v.nome+(v.ano?' '+v.ano:'');
  document.getElementById('v-preco').value   = v.anuncio||'';
  if(document.getElementById('vnd-est-busca')) document.getElementById('vnd-est-busca').value='';
  if(document.getElementById('vnd-est-resultados')) document.getElementById('vnd-est-resultados').innerHTML='';
  calcComissaoVeiculo();
  showToast('🚗 Veículo do estoque selecionado!');
}

// ─── Integração estoque → modal clientes ───
function filtrarEstoqueCliente(){
  const q   = (document.getElementById('cli-est-busca')?.value||'').toLowerCase();
  const res = document.getElementById('cli-est-resultados');
  if(!res) return;
  if(!q){ res.innerHTML=''; return; }
  const matches = estoque.filter(v=>v.status==='Disponível'&&(v.nome||'').toLowerCase().includes(q)).slice(0,4);
  if(matches.length===0){ res.innerHTML='<div style="font-size:12px;color:var(--text3);padding:4px">Nenhum veículo disponível encontrado.</div>'; return; }
  res.innerHTML = matches.map(v=>`
    <div onclick="selecionarEstoqueCliente(${v.id})" style="padding:7px 10px;background:var(--surface);border:1px solid var(--border);border-radius:6px;margin-top:4px;cursor:pointer;display:flex;align-items:center;gap:10px;transition:all .15s"
      onmouseover="this.style.borderColor='var(--blue)';this.style.background='var(--blue-bg)'"
      onmouseout="this.style.borderColor='var(--border)';this.style.background='var(--surface)'">
      ${v.fotos&&v.fotos.length>0?`<img src="${v.fotos[0].dataUrl}" style="width:40px;height:32px;object-fit:cover;border-radius:4px;flex-shrink:0">`:'<div style="width:40px;height:32px;background:var(--surface2);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">🚗</div>'}
      <div style="flex:1;min-width:0">
        <div style="font-weight:600;font-size:13px">${v.nome}${v.ano?' '+v.ano:''}</div>
        <div style="font-size:11px;color:var(--text3)">${v.cor||''}${v.km?' · '+v.km.toLocaleString('pt-BR')+'km':''} · R$ ${v.anuncio?v.anuncio.toLocaleString('pt-BR'):'—'}</div>
      </div>
      <span style="font-size:11px;color:var(--blue);font-weight:600;white-space:nowrap">Usar →</span>
    </div>`).join('');
}

function selecionarEstoqueCliente(id){
  const v = estoque.find(x=>x.id===id); if(!v) return;
  document.getElementById('c-veiculo').value        = v.nome+(v.ano?' '+v.ano:'');
  document.getElementById('c-preco-anuncio').value  = v.anuncio||'';
  document.getElementById('c-estoque-id').value     = v.id;
  // Pre-fill preco with anuncio so desconto shows zero by default
  if(!document.getElementById('c-preco').value) document.getElementById('c-preco').value = v.anuncio||'';
  if(document.getElementById('cli-est-busca'))    document.getElementById('cli-est-busca').value='';
  if(document.getElementById('cli-est-resultados')) document.getElementById('cli-est-resultados').innerHTML='';
  verificarDescontoCliente();
  showToast('🚗 Veículo do estoque importado!');
}

// ─── PERSIST ───
function saveData(){localStorage.setItem('vv_leads',JSON.stringify(leads));}
function saveClientesData(){localStorage.setItem('vv_clientes',JSON.stringify(clientes));}
function saveDiretoresData(){localStorage.setItem('vv_diretores',JSON.stringify(diretores));}
function exportCSV(){const h=['Nome','Telefone','Origem','Veículo','Temp','Status','Tent','1ºContato','PróxContato','Obs'];const r=leads.map(l=>[l.nome,l.telefone,l.origem,l.veiculo,l.temperatura,l.status,l.tentativas||0,l.data||'',l.proximoContato||'',l.obs||''].map(v=>`"${v}"`).join(','));const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,\uFEFF'+encodeURIComponent([h.join(','),...r].join('\n'));a.download='leads-victor.csv';a.click();showToast('📥 CSV exportado!');}

// ─── UTILS ───
function showToast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000);}
function copyMsg(i){navigator.clipboard.writeText(MSGS[i]).then(()=>showToast('📋 Mensagem copiada!'));}

// ─── SIDEBAR ───
function toggleSidebar(){document.getElementById('sidebar').classList.toggle('collapsed');document.getElementById('main-content').classList.toggle('collapsed');localStorage.setItem('vv_sidebar',document.getElementById('sidebar').classList.contains('collapsed')?'1':'0');}
// Always start expanded — clear any saved collapsed state
localStorage.removeItem('vv_sidebar');

// ─── DEMO DATA ───
function initDemoData(){
  if(leads.length>0)return;
  const h=new Date().toISOString().split('T')[0],on=new Date(Date.now()-86400000).toISOString().split('T')[0],am=new Date(Date.now()+86400000).toISOString().split('T')[0];
  leads=[
    {id:1,nome:'Carlos Oliveira',telefone:'(11) 98765-4321',origem:'Webmotors',veiculo:'HB20 2022 Sense',temperatura:'Quente',status:'Em negociação',data:on,proximoContato:h,tentativas:2,obs:'Quer financiar 48x',historico:[{data:'Ontem',acao:'Lead criado',nota:''}]},
    {id:2,nome:'Marina Santos',telefone:'(11) 91234-5678',origem:'Indicação',veiculo:'Jeep Renegade 2021',temperatura:'Quente',status:'Visita agendada',data:on,proximoContato:am,tentativas:3,obs:'Visita amanhã 14h',historico:[{data:'Ontem',acao:'Lead criado',nota:''}]},
    {id:3,nome:'Roberto Lima',telefone:'(21) 99876-5432',origem:'OLX',veiculo:'Gol 2019 Trendline',temperatura:'Morno',status:'Aguardando resposta',data:h,proximoContato:am,tentativas:1,obs:'Perguntou sobre IPVA',historico:[{data:'Hoje',acao:'Primeiro contato',nota:''}]},
    {id:4,nome:'Fernanda Costa',telefone:'(11) 95555-7777',origem:'Facebook',veiculo:'Onix Plus 2023',temperatura:'Frio',status:'Primeiro contato',data:on,proximoContato:h,tentativas:1,obs:'Visualizou mas não respondeu',historico:[{data:'Ontem',acao:'Primeiro contato',nota:''}]},
    {id:5,nome:'André Pereira',telefone:'(11) 93333-1111',origem:'Site da loja',veiculo:'Strada 2022 Freedom',temperatura:'Quente',status:'Proposta enviada',data:h,proximoContato:am,tentativas:4,obs:'Proposta R$78k entrada R$15k',historico:[{data:'Hoje',acao:'Proposta enviada',nota:''}]},
    {id:6,nome:'Juliana Ramos',telefone:'(11) 97777-2222',origem:'Mercado Livre',veiculo:'T-Cross 2021 Highline',temperatura:'Morno',status:'Interessado',data:on,proximoContato:h,tentativas:2,obs:'Perguntou sobre km e segunda chave',historico:[{data:'Ontem',acao:'Demonstrou interesse',nota:''}]}
  ];saveData();
  if(clientes.length===0){
    clientes=[
      {id:101,nome:'Marcos Ferreira',telefone:'(11) 98888-1111',cidade:'São Paulo',aniversario:'1985-03-15',veiculo:'Onix Hatch 2022 LTZ',preco:72000,pagamento:'Financiamento',data:'2024-01-10',obs:'Indicado por amigo'},
      {id:102,nome:'Patrícia Nunes',telefone:'(11) 97777-3333',cidade:'Santo André',aniversario:'1990-07-22',veiculo:'Jeep Compass 2021',preco:142000,pagamento:'À vista',data:'2024-02-14',obs:'Pagou à vista'},
      {id:103,nome:'Lucas Barbosa',telefone:'(21) 96666-5555',cidade:'Guarulhos',aniversario:'1988-11-08',veiculo:'Strada Freedom 2023',preco:88000,pagamento:'Troca + Dinheiro',data:'2024-03-05',obs:'Deu Gol 2018 como entrada'}
    ];saveClientesData();
  }
}


// ═══════════════════════════════════════════════════
// CHAT COM DIRETORES — IA
// ═══════════════════════════════════════════════════

let chatDirIdx = -1;
let chatHistory = {}; // indexed by diretor idx

// Personalidades e system prompts por departamento
const DIR_PERSONAS = {
  'Leads': {
    emoji: '📊',
    color: '#2563eb',
    bgClass: 'av-lead',
    systemPrompt: (data) => `Você é o Diretor de Leads da Victor Veículos, um assessor analítico e direto. Seu nome é ${data.nome}.

PERSONALIDADE:
- Analítico, objetivo, focado em dados e conversão
- Fala de forma direta, sem enrolação
- Usa dados reais para embasar sugestões
- Cobra resultados e sugere ações concretas imediatas

SEUS DADOS DO SISTEMA (hoje ${new Date().toLocaleDateString('pt-BR')}):
- Total de leads: ${data.totalLeads}
- Follow-ups para hoje: ${data.followupsHoje}
- Leads quentes: ${data.leadsQuentes}
- Em negociação: ${data.emNegociacao}
- Taxa de conversão: ${data.taxaConversao}%
- Leads por status: ${data.leadsPorStatus}
- Leads por origem: ${data.leadsPorOrigem}
- Leads detalhados: ${data.leadsResumido}

ESPECIALIDADE:
- Qualificação de leads
- Scripts de abordagem e respostas para clientes
- Análise de funil de vendas
- Estratégias de conversão por origem
- Priorização de contatos

Responda em português brasileiro. Seja direto e prático. Cite dados reais do sistema quando relevante. Dê sugestões acionáveis, não genéricas.`
  },
  'Prospecção': {
    emoji: '🎯',
    color: '#16a34a',
    bgClass: 'av-prosp',
    systemPrompt: (data) => `Você é o Diretor de Prospecção da Victor Veículos. Seu nome é ${data.nome}.

PERSONALIDADE:
- Agressivo (no bom sentido), motivador, energético
- Cobra ação imediata, não aceita desculpas
- Cria metas diárias e semanais
- Fala com urgência e entusiasmo

DADOS DO SISTEMA:
- Total de leads: ${data.totalLeads}
- Follow-ups hoje: ${data.followupsHoje}
- Leads frios (potencial para prospecção ativa): ${data.leadsFrios}
- Leads perdidos recentes: ${data.leadsPerdidos}
- Clientes totais: ${data.totalClientes}

ESPECIALIDADE:
- Estratégias de captação ativa
- Cold call e abordagem direta
- Metas diárias e semanais de prospecção
- Reativação de leads perdidos
- Parcerias e indicações

Responda em português brasileiro. Seja motivador e energético. Use linguagem de vendas. Crie metas concretas com números.`
  },
  'Marketing': {
    emoji: '📱',
    color: '#E8640A',
    bgClass: 'av-mkt',
    systemPrompt: (data) => `Você é o Diretor de Marketing da Victor Veículos. Seu nome é ${data.nome}.

PERSONALIDADE:
- Criativo, estratégico, antenado em tendências
- Pensa em conteúdo, storytelling e engajamento
- Analisa o que funciona e o que não funciona
- Sugere posts, reels, anúncios e campanhas

DADOS DO SISTEMA:
- Origens dos leads: ${data.leadsPorOrigem}
- Total leads: ${data.totalLeads} | Conversão: ${data.taxaConversao}%
- Leads por plataforma (para saber onde investir): ${data.leadsOrigemDetalhado}
- Veículos mais procurados: ${data.veiculosMaisProcurados}

ESPECIALIDADE:
- Criação de posts para Instagram, Facebook, TikTok
- Ideias de Reels e vídeos curtos
- Estratégias de anúncios pagos (Meta Ads, Google)
- Campanhas sazonais
- Copywriting e legendas

Responda em português brasileiro. Seja criativo e prático. Sugira exemplos reais de conteúdo. Use emojis e linguagem moderna.`
  },
  'Financeiro': {
    emoji: '💰',
    color: '#d97706',
    bgClass: 'av-fin',
    systemPrompt: (data) => `Você é o Diretor Financeiro da Victor Veículos. Seu nome é ${data.nome}.

PERSONALIDADE:
- Racional, preciso, focado em números e lucro
- Fala em termos de ROI, margem, ticket médio
- Analisa comissões, ganhos e projeções
- Sugere otimizações financeiras

DADOS DO SISTEMA:
- Receita total de vendas: R$ ${data.receitaTotal.toLocaleString('pt-BR')}
- Total de clientes: ${data.totalClientes}
- Ticket médio: R$ ${data.ticketMedio.toLocaleString('pt-BR')}
- Vendas por forma de pagamento: ${data.pagamentoDetalhado}
- Leads em negociação: ${data.emNegociacao}
- Leads com proposta enviada: ${data.comProposta}
- Clientes detalhados: ${data.clientesResumido}

ESPECIALIDADE:
- Análise de comissões e margens
- Projeções de receita
- Estratégias de precificação
- Análise de financiamentos vs à vista
- Controle de propostas e fechamentos

Responda em português brasileiro. Use dados numéricos reais. Seja preciso e objetivo. Sugira melhorias financeiras concretas.`
  },
  'Pós Venda': {
    emoji: '🤝',
    color: '#7c3aed',
    bgClass: 'av-pos',
    systemPrompt: (data) => `Você é o Diretor de Pós-Venda da Victor Veículos. Seu nome é ${data.nome}.

PERSONALIDADE:
- Relacional, empático, focado em fidelização
- Cobra follow-up com clientes pós-venda
- Pensa em avaliações, indicações e retorno
- Fala com calor humano mas é estratégico

DADOS DO SISTEMA:
- Total de clientes: ${data.totalClientes}
- Clientes detalhados: ${data.clientesDetalhado}
- Aniversariantes este mês: ${data.anivMes}
- Clientes por forma de pagamento: ${data.pagamentoDetalhado}
- Leads fechados recentes: ${data.fechadosRecentes}

ESPECIALIDADE:
- Estratégias de fidelização
- Programas de indicação
- Follow-up pós-venda
- Mensagens de aniversário e datas especiais
- Avaliações no Google e redes sociais

Responda em português brasileiro. Seja relacional e estratégico. Sugira ações de relacionamento concretas com os clientes reais do sistema.`
  }
};

function buildSystemData(deptIdx) {
  const today = new Date().toISOString().split('T')[0];
  const mm = new Date().getMonth() + 1;

  // Leads stats
  const totalLeads = leads.length;
  const followupsHoje = leads.filter(l => l.proximoContato === today && !['Fechado','Perdido'].includes(l.status)).length;
  const leadsQuentes = leads.filter(l => l.temperatura === 'Quente').length;
  const leadsFrios = leads.filter(l => l.temperatura === 'Frio').length;
  const leadsPerdidos = leads.filter(l => l.status === 'Perdido').length;
  const emNegociacao = leads.filter(l => ['Em negociação','Interessado','Visita agendada','Proposta enviada'].includes(l.status)).length;
  const comProposta = leads.filter(l => l.status === 'Proposta enviada').length;
  const fechados = leads.filter(l => l.status === 'Fechado').length;
  const taxaConversao = totalLeads ? Math.round(fechados / totalLeads * 100) : 0;

  // Por status
  const allS = ['Novo lead','Primeiro contato','Aguardando resposta','Em negociação','Interessado','Visita agendada','Proposta enviada','Fechado','Perdido','Follow-up longo prazo'];
  const leadsPorStatus = allS.map(s => `${s}: ${leads.filter(l=>l.status===s).length}`).filter(s=>!s.endsWith(': 0')).join(', ');

  // Por origem
  const origens = {};
  leads.forEach(l => { origens[l.origem] = (origens[l.origem]||0) + 1; });
  const leadsPorOrigem = Object.entries(origens).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k}:${v}`).join(', ');
  const leadsOrigemDetalhado = leadsPorOrigem;

  // Veículos mais procurados
  const veiculos = {};
  leads.forEach(l => { if(l.veiculo) { const v = l.veiculo.split(' ').slice(0,2).join(' '); veiculos[v] = (veiculos[v]||0)+1; } });
  const veiculosMaisProcurados = Object.entries(veiculos).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>`${k}(${v})`).join(', ');

  // Resumo leads (primeiros 8)
  const leadsResumido = leads.slice(0,8).map(l=>`${l.nome}|${l.status}|${l.temperatura}|${l.proximoContato||'?'}`).join(' / ');
  const fechadosRecentes = leads.filter(l=>l.status==='Fechado').slice(0,5).map(l=>l.nome).join(', ') || 'nenhum';

  // Clientes stats
  const totalClientes = clientes.length;
  const receitaTotal = clientes.reduce((s,c)=>s+(c.preco||0),0);
  const ticketMedio = totalClientes ? Math.round(receitaTotal / totalClientes) : 0;
  const anivMes = clientes.filter(c=>c.aniversario&&parseInt(c.aniversario.split('-')[1])===mm).length;
  const pagamentos = {};
  clientes.forEach(c=>{ pagamentos[c.pagamento||'?'] = (pagamentos[c.pagamento||'?']||0)+1; });
  const pagamentoDetalhado = Object.entries(pagamentos).map(([k,v])=>`${k}:${v}`).join(', ');
  const clientesResumido = clientes.slice(0,6).map(c=>`${c.nome}|${c.veiculo}|R$${c.preco?.toLocaleString('pt-BR')}`).join(' / ');
  const clientesDetalhado = clientes.map(c=>`${c.nome}(${c.veiculo}, ${c.pagamento}, ${c.cidade||'?'})`).join(' / ') || 'nenhum';

  return {
    nome: diretores[deptIdx].nome,
    totalLeads, followupsHoje, leadsQuentes, leadsFrios, leadsPerdidos,
    emNegociacao, comProposta, fechados, taxaConversao,
    leadsPorStatus, leadsPorOrigem, leadsOrigemDetalhado, veiculosMaisProcurados,
    leadsResumido, fechadosRecentes,
    totalClientes, receitaTotal, ticketMedio, anivMes,
    pagamentoDetalhado, clientesResumido, clientesDetalhado
  };
}

function getContextSummary(deptIdx) {
  const d = diretores[deptIdx];
  const today = new Date().toISOString().split('T')[0];
  const mm = new Date().getMonth() + 1;
  const dept = d.dept;
  if(dept === 'Leads') {
    const fw = leads.filter(l=>l.proximoContato===today&&!['Fechado','Perdido'].includes(l.status)).length;
    return `📊 ${leads.length} leads · 🔔 ${fw} follow-ups hoje · 🔥 ${leads.filter(l=>l.temperatura==='Quente').length} quentes`;
  }
  if(dept === 'Prospecção') {
    return `🎯 ${leads.length} leads · ❄️ ${leads.filter(l=>l.temperatura==='Frio').length} frios · ❌ ${leads.filter(l=>l.status==='Perdido').length} perdidos`;
  }
  if(dept === 'Marketing') {
    const ori = {}; leads.forEach(l=>{ori[l.origem]=(ori[l.origem]||0)+1;});
    const top = Object.entries(ori).sort((a,b)=>b[1]-a[1])[0];
    return `📱 ${leads.length} leads · Top origem: ${top?top[0]:'—'} · ${leads.filter(l=>l.status==='Fechado').length} vendidos`;
  }
  if(dept === 'Financeiro') {
    const rec = clientes.reduce((s,c)=>s+(c.preco||0),0);
    return `💰 Receita: R$${Math.round(rec/1000)}k · ${clientes.length} clientes · ${leads.filter(l=>l.status==='Proposta enviada').length} propostas abertas`;
  }
  if(dept === 'Pós Venda') {
    const aniv = clientes.filter(c=>c.aniversario&&parseInt(c.aniversario.split('-')[1])===mm).length;
    return `🤝 ${clientes.length} clientes · 🎂 ${aniv} aniv. este mês · ${leads.filter(l=>l.status==='Fechado').length} fechamentos`;
  }
  return '';
}

function openChat(idx) {
  chatDirIdx = idx;
  if(!chatHistory[idx]) chatHistory[idx] = [];

  const d = diretores[idx];
  const dept = d.dept;
  const persona = DIR_PERSONAS[dept] || DIR_PERSONAS['Leads'];

  // Set header
  document.getElementById('chat-nome').textContent = d.nome;
  document.getElementById('chat-dept').textContent = dept + ' · IA';
  document.getElementById('chat-avatar').className = 'chat-avatar ' + persona.bgClass;
  document.getElementById('chat-avatar').innerHTML = avatarSVG(persona.color).replace('viewBox="0 0 64 64"','viewBox="0 0 64 64"').replace('width:62px; height:62px;','');

  // Context strip
  document.getElementById('chat-context').textContent = getContextSummary(idx);

  // Render history
  renderChatMessages();

  // Welcome message if new
  if(chatHistory[idx].length === 0) {
    const welcomes = {
      'Leads': `E aí! Sou ${d.nome}, seu Diretor de Leads. Vi aqui o seu funil — vamos analisar os dados e fechar mais negócios? Me faz uma pergunta ou me pede uma análise. 📊`,
      'Prospecção': `BORA! Sou ${d.nome} e não aceito desculpa! Você tem leads esperando contato agora mesmo. Me diz o que tá travando sua prospecção que eu te dou o plano de ação! 🎯`,
      'Marketing': `Oi! Sou ${d.nome}, seu Diretor de Marketing 🎨 Analisei os seus dados de origem de leads — temos muito conteúdo pra criar! Me pergunta sobre posts, reels, anúncios ou qualquer estratégia de marketing.`,
      'Financeiro': `Bom dia. Sou ${d.nome}, Diretor Financeiro. Tenho acesso aos seus números de vendas e receita. Vamos analisar sua performance financeira e identificar oportunidades de melhoria. 💰`,
      'Pós Venda': `Olá! Sou ${d.nome} 🤝 Cuidar dos clientes que já compraram é tão importante quanto conquistar novos. Já vi seus dados de clientes — tem coisa boa pra trabalhar aqui. Como posso ajudar?`
    };
    const welcome = welcomes[dept] || `Olá! Sou ${d.nome}. Como posso ajudar?`;
    chatHistory[idx].push({ role: 'assistant', content: welcome, time: timeNow() });
    renderChatMessages();
  }

  document.getElementById('chat-overlay').classList.add('open');
  setTimeout(()=>{ document.getElementById('chat-input').focus(); scrollChatBottom(); }, 100);
}

function closeChat() {
  document.getElementById('chat-overlay').classList.remove('open');
  saveChatHistory();
}

function timeNow() {
  return new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
}

function renderChatMessages() {
  const container = document.getElementById('chat-messages');
  const hist = chatHistory[chatDirIdx] || [];
  container.innerHTML = hist.map(m => `
    <div class="msg-bubble ${m.role === 'user' ? 'user' : 'bot'}">
      ${m.content.replace(/\n/g,'<br>')}
      <span class="msg-time">${m.time||''}</span>
    </div>`).join('');
  scrollChatBottom();
}

function scrollChatBottom() {
  const c = document.getElementById('chat-messages');
  setTimeout(()=>{ c.scrollTop = c.scrollHeight; }, 50);
}

function addTypingIndicator() {
  const container = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'msg-bubble typing';
  div.id = 'typing-indicator';
  div.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
  container.appendChild(div);
  scrollChatBottom();
}

function removeTypingIndicator() {
  const t = document.getElementById('typing-indicator');
  if(t) t.remove();
}

async function sendChatMsg() {
  const input = document.getElementById('chat-input');
  const msg = input.value.trim();
  if(!msg || chatDirIdx < 0) return;

  // Check API key
  let apiKey = localStorage.getItem('vv_api_key') || '';
  if(!apiKey) {
    apiKey = prompt('🔑 Cole sua chave da API Anthropic para ativar os Diretores IA:\n(Começa com sk-ant-...)');
    if(!apiKey || !apiKey.startsWith('sk-')) { showToast('⚠️ Chave inválida. Use uma chave Anthropic válida.'); return; }
    localStorage.setItem('vv_api_key', apiKey.trim());
  }

  input.value = '';
  input.style.height = 'auto';
  document.getElementById('chat-send-btn').disabled = true;

  // Add user message
  chatHistory[chatDirIdx].push({ role: 'user', content: msg, time: timeNow() });
  renderChatMessages();
  addTypingIndicator();

  // Build messages for API (without time field)
  const dept = diretores[chatDirIdx].dept;
  const persona = DIR_PERSONAS[dept] || DIR_PERSONAS['Leads'];
  const data = buildSystemData(chatDirIdx);
  const systemPrompt = persona.systemPrompt(data);

  const apiMessages = chatHistory[chatDirIdx]
    .filter(m => m.role !== 'system')
    .map(m => ({ role: m.role, content: m.content }));

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        system: systemPrompt,
        messages: apiMessages
      })
    });

    removeTypingIndicator();

    if(!response.ok) {
      const err = await response.json().catch(()=>({error:{message:'Erro desconhecido'}}));
      const errMsg = err?.error?.message || `Erro HTTP ${response.status}`;
      if(response.status === 401) {
        localStorage.removeItem('vv_api_key');
        showToast('🔑 Chave inválida. Tente novamente.');
        chatHistory[chatDirIdx].push({ role: 'assistant', content: '❌ Chave de API inválida. Clique em "Conversar" novamente para inserir uma chave válida.', time: timeNow() });
      } else {
        chatHistory[chatDirIdx].push({ role: 'assistant', content: `❌ Erro: ${errMsg}`, time: timeNow() });
      }
    } else {
      const data2 = await response.json();
      const reply = data2.content?.[0]?.text || '...';
      chatHistory[chatDirIdx].push({ role: 'assistant', content: reply, time: timeNow() });
    }
  } catch(e) {
    removeTypingIndicator();
    chatHistory[chatDirIdx].push({ role: 'assistant', content: `❌ Erro de conexão: ${e.message}`, time: timeNow() });
  }

  renderChatMessages();
  document.getElementById('chat-send-btn').disabled = false;
  document.getElementById('chat-input').focus();
  saveChatHistory();
}

function autoResizeInput(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 100) + 'px';
}

function saveChatHistory() {
  try { localStorage.setItem('vv_chat_history', JSON.stringify(chatHistory)); } catch(e) {}
}

function loadChatHistory() {
  try {
    const saved = localStorage.getItem('vv_chat_history');
    if(saved) chatHistory = JSON.parse(saved);
  } catch(e) {}
}

loadChatHistory();

// Close chat clicking overlay background
document.getElementById('chat-overlay').addEventListener('click', function(e){
  if(e.target === this) closeChat();
});

document.getElementById('modal-overlay').addEventListener('click',e=>{if(e.target===document.getElementById('modal-overlay'))closeModal();});
document.getElementById('modal-cli-overlay').addEventListener('click',e=>{if(e.target===document.getElementById('modal-cli-overlay'))closeClienteModal();});
document.getElementById('modal-dir-overlay').addEventListener('click',e=>{if(e.target===document.getElementById('modal-dir-overlay'))document.getElementById('modal-dir-overlay').classList.remove('open');});
document.getElementById('modal-vnd-overlay').addEventListener('click',e=>{if(e.target===document.getElementById('modal-vnd-overlay'))closeVendaModal();});
document.getElementById('modal-est-overlay').addEventListener('click',e=>{if(e.target===document.getElementById('modal-est-overlay'))closeEstoqueModal();});
document.getElementById('modal-wpp-overlay').addEventListener('click',e=>{if(e.target===document.getElementById('modal-wpp-overlay'))document.getElementById('modal-wpp-overlay').classList.remove('open');});

// ═══════════════════════════════════════════════════
// SISTEMA DE LOGIN
// ═══════════════════════════════════════════════════
const AUTH_KEY='vv_auth_user', SESSION_KEY='vv_session', RESET_KEY='vv_reset_code';
let _recMode='em';

function _hash(s){let h=5381,str='VV24_'+s;for(let i=0;i<str.length;i++){h=((h<<5)+h)^str.charCodeAt(i);}return'h'+(h>>>0).toString(16);}

function _show(id,msg,isErr){
  var el=document.getElementById(id); if(!el)return;
  el.innerHTML=msg; el.style.display='block';
}
function _hide(id){var el=document.getElementById(id);if(el){el.style.display='none';el.innerHTML='';}}

function lTab(t){
  ['e','c','r'].forEach(function(x){
    var p=document.getElementById('lpanel-'+x);
    var b=document.getElementById('ltab-'+x);
    if(p) p.className='lpanel'+(t===x?' on':'');
    if(b) b.className='ltab'+(t===x?' on':'');
  });
  ['lerr-e','lerr-c','lsuc-c','lerr-r','lsuc-r'].forEach(_hide);
}
function setLoginTab(t){var m={entrar:'e',cadastrar:'c',recuperar:'r'};lTab(m[t]||t);}
function mostrarTab(t){setLoginTab(t);}

function lForca(s){
  var sc=0;
  if(s.length>=6)sc++;if(s.length>=10)sc++;
  if(/[A-Z]/.test(s)&&/[0-9]/.test(s))sc++;
  if(/[^A-Za-z0-9]/.test(s))sc++;
  var cols=['#ef4444','#f97316','#eab308','#22c55e'];
  [1,2,3,4].forEach(function(i){
    var b=document.getElementById('lb'+i);
    if(b) b.style.background=i<=sc?cols[sc-1]:'rgba(255,255,255,.1)';
  });
}

function lCadastrar(){
  _hide('lerr-c'); _hide('lsuc-c');
  var nome  =(document.getElementById('lc-nome')?.value||'').trim();
  var email =(document.getElementById('lc-email')?.value||'').trim().toLowerCase();
  var cel   =(document.getElementById('lc-cel')?.value||'').trim();
  var senha = document.getElementById('lc-senha')?.value||'';
  var conf  = document.getElementById('lc-conf')?.value||'';

  if(!nome)                        return _show('lerr-c','⚠️ Informe seu nome.',true);
  if(!email||email.indexOf('@')<0) return _show('lerr-c','⚠️ E-mail inválido. Precisa conter @',true);
  if(senha.length<6)               return _show('lerr-c','⚠️ Senha mínimo 6 caracteres.',true);
  if(senha!==conf)                 return _show('lerr-c','⚠️ As senhas não coincidem.',true);

  if(localStorage.getItem(AUTH_KEY)) return _show('lerr-c','⚠️ Conta já existe. Use "Recuperar".',true);

  var user={nome:nome,email:email,celular:cel,senhaHash:_hash(senha),dt:new Date().toISOString()};
  localStorage.setItem(AUTH_KEY,JSON.stringify(user));
  _show('lsuc-c','✅ Conta criada! Redirecionando para o login...');
  setTimeout(function(){lTab('e');},1800);
}

function lLogin(){
  _hide('lerr-e');
  var email=(document.getElementById('le-email')?.value||'').trim().toLowerCase();
  var senha= document.getElementById('le-senha')?.value||'';
  if(!email||!senha) return _show('lerr-e','⚠️ Preencha e-mail e senha.',true);
  var raw=localStorage.getItem(AUTH_KEY);
  if(!raw) return _show('lerr-e','⚠️ Nenhuma conta. Clique em "Primeiro Acesso".',true);
  var user=JSON.parse(raw);
  if(user.email!==email||user.senhaHash!==_hash(senha)) return _show('lerr-e','❌ E-mail ou senha incorretos.',true);
  sessionStorage.setItem(SESSION_KEY,email);
  _abrirApp(user);
}

function _abrirApp(user){
  var av=document.getElementById('sb-user-avatar');if(av)av.textContent=(user.nome||'V')[0].toUpperCase();
  var nm=document.getElementById('sb-user-name');if(nm)nm.textContent=user.nome||user.email;
  var sc=document.getElementById('login-screen');
  if(sc){sc.style.transition='opacity .3s';sc.style.opacity='0';setTimeout(function(){sc.style.display='none';},320);}
}

function fazerLogout(){
  if(!confirm('Deseja sair?'))return;
  sessionStorage.removeItem(SESSION_KEY);
  var sc=document.getElementById('login-screen');
  if(sc){sc.style.opacity='1';sc.style.display='flex';}
  lTab('e');
  ['le-email','le-senha'].forEach(function(id){var el=document.getElementById(id);if(el)el.value='';});
}
function fazerLogin(){lLogin();}
function cadastrarUsuario(){lCadastrar();}

function lRecTab(m){
  _recMode=m;
  var ef=document.getElementById('lr-em-f'),cf=document.getElementById('lr-cel-f');
  var te=document.getElementById('lrtab-em'),tc=document.getElementById('lrtab-cel');
  if(ef)ef.style.display=m==='em'?'flex':'none';
  if(cf)cf.style.display=m==='cel'?'flex':'none';
  if(te)te.className='ltab'+(m==='em'?' on':'');
  if(tc)tc.className='ltab'+(m==='cel'?' on':'');
}

function lSolicitarCodigo(){
  _hide('lerr-r');_hide('lsuc-r');
  var raw=localStorage.getItem(AUTH_KEY);
  if(!raw)return _show('lerr-r','⚠️ Nenhuma conta cadastrada.',true);
  var user=JSON.parse(raw);
  if(_recMode==='em'){
    var v=(document.getElementById('lr-email')?.value||'').trim().toLowerCase();
    if(v!==user.email)return _show('lerr-r','❌ E-mail não encontrado.',true);
  } else {
    var v=(document.getElementById('lr-cel')?.value||'').replace(/\D/g,'');
    var c=(user.celular||'').replace(/\D/g,'');
    if(!c||v!==c)return _show('lerr-r','❌ Celular não encontrado.',true);
  }
  var cod=String(Math.floor(100000+Math.random()*900000));
  localStorage.setItem(RESET_KEY,JSON.stringify({cod:cod,exp:Date.now()+900000}));
  _show('lsuc-r','<div style="text-align:center">🔑 Seu código:<br><span style="font-family:monospace;font-size:26px;letter-spacing:6px;color:#E8640A">'+cod+'</span><br><small>Válido por 15 min — anote!</small></div>');
  setTimeout(function(){
    var p1=document.getElementById('lr-p1'),p2=document.getElementById('lr-p2');
    if(p1)p1.style.display='none';if(p2)p2.style.display='block';
  },1500);
}

function lRedefinir(){
  _hide('lerr-r');
  var cod=(document.getElementById('lr-cod')?.value||'').trim();
  var nova=document.getElementById('lr-nova')?.value||'';
  var conf=document.getElementById('lr-conf')?.value||'';
  var s=JSON.parse(localStorage.getItem(RESET_KEY)||'null');
  if(!s)return _show('lerr-r','⚠️ Solicite um novo código.',true);
  if(Date.now()>s.exp)return _show('lerr-r','⏰ Código expirado.',true);
  if(cod!==s.cod)return _show('lerr-r','❌ Código incorreto.',true);
  if(nova.length<6)return _show('lerr-r','⚠️ Senha mínimo 6 caracteres.',true);
  if(nova!==conf)return _show('lerr-r','⚠️ Senhas não coincidem.',true);
  var user=JSON.parse(localStorage.getItem(AUTH_KEY));
  user.senhaHash=_hash(nova);
  localStorage.setItem(AUTH_KEY,JSON.stringify(user));
  localStorage.removeItem(RESET_KEY);
  _show('lsuc-r','✅ Senha redefinida!');
  setTimeout(function(){lTab('e');},1800);
}

function initLogin(){
  var user=JSON.parse(localStorage.getItem(AUTH_KEY)||'null');
  var sess=sessionStorage.getItem(SESSION_KEY);
  if(sess&&user&&sess===user.email){_abrirApp(user);return;}
  lTab(user?'e':'c');
  var sc=document.getElementById('login-screen');
  if(sc)sc.style.display='flex';
}
initLogin();

// ─── CLEAR DEMO ESTOQUE (run once to wipe pre-loaded vehicles) ───
(function(){
  const cleared = localStorage.getItem('vv_estoque_cleared_v1');
  if(!cleared){
    localStorage.removeItem('vv_estoque');
    estoque = [];
    localStorage.setItem('vv_estoque_cleared_v1','1');
  }
})();

// ═══════════════════════════════════════════════════
// PWA — PROGRESSIVE WEB APP
// ═══════════════════════════════════════════════════
(function setupPWA(){
  // Create SVG icon as data URL (orange car on dark bg)
  const iconSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="80" fill="#1c1f24"/><text x="256" y="340" font-size="280" text-anchor="middle" fill="#E8640A">🚗</text><rect x="60" y="390" width="392" height="28" rx="14" fill="#E8640A" opacity=".4"/></svg>`;
  const iconURL = 'data:image/svg+xml;base64,' + btoa(iconSVG);

  // Set apple touch icon
  const atIcon = document.getElementById('apple-touch-icon');
  if(atIcon){ atIcon.rel='apple-touch-icon'; atIcon.href=iconURL; }

  // Create and inject manifest
  const manifest = {
    name: 'Victor Veículos CRM',
    short_name: 'Victor CRM',
    description: 'Sistema de gestão de leads, clientes, estoque e vendas',
    start_url: '.',
    display: 'standalone',
    orientation: 'any',
    background_color: '#1c1f24',
    theme_color: '#E8640A',
    icons: [
      { src: iconURL, sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
      { src: iconURL, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }
    ]
  };
  const blob = new Blob([JSON.stringify(manifest)], {type:'application/json'});
  const manifestURL = URL.createObjectURL(blob);
  const mLink = document.getElementById('pwa-manifest');
  if(mLink) mLink.href = manifestURL;

  // Register service worker (inline via blob)
  if('serviceWorker' in navigator){
    const swCode = `
const CACHE='victor-crm-v1';
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./'])));
  self.skipWaiting();
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e=>{
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).catch(()=>caches.match('./'))));
});`;
    const swBlob = new Blob([swCode], {type:'application/javascript'});
    const swURL = URL.createObjectURL(swBlob);
    navigator.serviceWorker.register(swURL).catch(()=>{});
  }

  // Show install prompt if available
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e=>{
    e.preventDefault();
    deferredPrompt = e;
    // Show install button
    const btn = document.getElementById('pwa-install-btn');
    if(btn) btn.style.display='flex';
  });
  window.installPWA = ()=>{
    if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt.userChoice.then(()=>{ deferredPrompt=null; const btn=document.getElementById('pwa-install-btn'); if(btn) btn.style.display='none'; }); }
  };
  window.addEventListener('appinstalled', ()=>{ showToast('✅ App instalado com sucesso!'); });
})();
