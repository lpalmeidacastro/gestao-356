// HOJE=2026-12-01
// Prepara dados para as fotos das janelas (não é teste; usado por telas/fotos.mjs)
(function(){const P='empresas/356/';const M=window.__M;
M[P+'fornecedores/F1']={nome:'Distribuidora Sol Nascente',tipos:['Bebidas','Gelo']};
M[P+'fornProdutos/FP1']={fornecedorId:'F1',nome:'Heineken long neck 330 ml',preco:6.9};
M[P+'fornProdutos/FP2']={fornecedorId:'F1',nome:'Absolut Vodka 1 L',preco:89.9};
M[P+'pedidos/A1']={fornecedorId:'F1',fornecedorNome:'Distribuidora Sol Nascente',data:'2026-11-30',valor:1173.6,itens:[{prodId:'FP2',nome:'Absolut Vodka 1 L',qtd:6,preco:89.9,total:539.4},{prodId:'FP1',nome:'Heineken long neck 330 ml',qtd:48,preco:6.9,total:331.2},{prodId:'x',nome:'Beats Rosa Lata 269 ml',qtd:24,preco:7.5,total:180},{prodId:'y',nome:'Busca Brisa Melancia',qtd:12,preco:10.25,total:123}],entregue:false,obs:'',confId:'Q'.repeat(40),confSituacao:'aberta',criadoEm:{toMillis:()=>1}};
M['conferencias/'+'Q'.repeat(40)]={empresaId:'356',pedidoId:'A1',fornecedorNome:'Distribuidora Sol Nascente',dataPedido:'2026-11-30',itens:[{i:0,nome:'Absolut Vodka 1 L',qtd:6},{i:1,nome:'Heineken long neck 330 ml',qtd:48},{i:2,nome:'Beats Rosa Lata 269 ml',qtd:24},{i:3,nome:'Busca Brisa Melancia',qtd:12}],expiraEmMs:Date.now()+5e8,situacao:'enviada',criadoEmMs:Date.now()-3e6,resposta:{nome:'Rodrigo Albuquerque',itens:[{i:0,st:'ok',qtd:6,tipo:'',obs:''},{i:1,st:'qtd',qtd:36,tipo:'',obs:'uma caixa veio amassada'},{i:2,st:'falta',qtd:0,tipo:'',obs:''},{i:3,st:'tipo',qtd:0,tipo:'Busca Brisa Maracujá',obs:''}],obs:'Entregador chegou às 10h, faltou nota de uma caixa.',enviadoEmMs:Date.now()-6e5}};
M['conferencias/'+'R'.repeat(40)]={empresaId:'356',pedidoId:'A1',fornecedorNome:'Distribuidora Sol Nascente',dataPedido:'2026-11-30',itens:[{i:0,nome:'Absolut Vodka 1 L',qtd:6},{i:1,nome:'Heineken long neck 330 ml',qtd:48},{i:2,nome:'Beats Rosa Lata 269 ml',qtd:24}],expiraEmMs:Date.now()+5e8,situacao:'aberta'};
})();
window.__pronto=false;
(async()=>{for(let k=0;k<60&&!(Store.s.user&&Store.s.perfil);k++)await wait(100);
 location.hash='#/empresa';await wait(800);
 await clicaAte('[data-act=setorTab][data-t=pedidos]','#pedForn');chg(document.querySelector('#pedForn'),'F1');await wait(800);
 window.__pronto=true;})();
