// Tudo que a pessoa digita fica aqui, no aparelho dela: localStorage para os
// textos e IndexedDB para as fotos. Nada é enviado: a página não tem servidor,
// e a política de segurança do index.html proíbe conexão para fora.
import { limparApolice, limparItem, limparCaso } from './nucleo.js';
import { COBERTURAS } from './coberturas.js';

const IDS = COBERTURAS.map((c) => c.id);
const CHAVES = { apolice: 'seguro.apolice', casos: 'seguro.casos', inventario: 'seguro.inventario', plano: 'caixa_plano' };

const ler = (chave) => { try { return JSON.parse(localStorage.getItem(chave)); } catch { return null; } };
const gravar = (chave, valor) => {
  try {
    if (valor === null) localStorage.removeItem(chave); else localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch { return false; }
};

const lista = (v, limpar) => (Array.isArray(v) ? v.map(limpar).filter(Boolean) : []);

export const lerApolice = () => limparApolice(ler(CHAVES.apolice), IDS);
export const gravarApolice = (a) => gravar(CHAVES.apolice, limparApolice(a, IDS));
export const lerInventario = () => lista(ler(CHAVES.inventario), limparItem);
export const gravarInventario = (itens) => gravar(CHAVES.inventario, itens);
export const lerCasos = () => lista(ler(CHAVES.casos), limparCaso);
export const gravarCasos = (casos) => gravar(CHAVES.casos, casos);

export function lerPlano() {
  const p = ler(CHAVES.plano);
  return Number.isInteger(p) && p >= 0 && p <= 3 ? p : null;
}
export const gravarPlano = (p) => gravar(CHAVES.plano, p);

// ---------- fotos ----------
let banco;
function abrir() {
  banco ??= new Promise((ok, erro) => {
    const r = indexedDB.open('seguro-residencial', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('fotos');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { banco = undefined; erro(r.error); };
  });
  return banco;
}
async function naLoja(modo, acao) {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const t = db.transaction('fotos', modo);
    const r = acao(t.objectStore('fotos'));
    t.oncomplete = () => ok(r?.result);
    t.onerror = t.onabort = () => erro(t.error);
  });
}
export const lerFoto = (id) => naLoja('readonly', (l) => l.get(id));
export const apagarFoto = (id) => naLoja('readwrite', (l) => l.delete(id));

/** Diminui a foto antes de guardar: a do celular tem 4 MB, e 1600 px já mostra a etiqueta. */
export async function guardarFoto(arquivo) {
  const img = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
  const tela = document.createElement('canvas');
  tela.width = Math.round(img.width * escala);
  tela.height = Math.round(img.height * escala);
  tela.getContext('2d').drawImage(img, 0, 0, tela.width, tela.height);
  img.close();
  const blob = await new Promise((ok) => tela.toBlob(ok, 'image/jpeg', 0.82));
  if (!blob) throw new Error('foto ilegível');
  const id = crypto.randomUUID();
  await naLoja('readwrite', (l) => l.put(blob, id));
  return id;
}

/** Fotos de itens que já não existem não ficam ocupando espaço. */
export async function varrerFotos() {
  const usadas = new Set(lerInventario().flatMap((i) => i.fotos));
  const todas = await naLoja('readonly', (l) => l.getAllKeys());
  for (const id of todas) if (!usadas.has(id)) await apagarFoto(id);
}

// ---------- cópia de segurança ----------
const paraDataUrl = (blob) => new Promise((ok, erro) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.onerror = () => erro(r.error);
  r.readAsDataURL(blob);
});
const deDataUrl = (url) => {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(url ?? '');
  return m ? new Blob([Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }) : null;
};

export async function montarCopia() {
  const inventario = lerInventario();
  const fotos = {};
  for (const id of inventario.flatMap((i) => i.fotos)) {
    const b = await lerFoto(id).catch(() => null);
    if (b) fotos[id] = await paraDataUrl(b);
  }
  return { tipo: 'seguro-residencial', versao: 1, apolice: lerApolice(), plano: lerPlano(), casos: lerCasos(), inventario, fotos };
}

/** O que o arquivo traz, já limpo, para a tela mostrar antes de trocar. */
export function abrirCopia(texto) {
  let bruto;
  try { bruto = JSON.parse(texto); } catch { return null; }
  if (bruto?.tipo !== 'seguro-residencial') return null;
  return {
    apolice: limparApolice(bruto.apolice, IDS),
    plano: Number.isInteger(bruto.plano) && bruto.plano >= 0 && bruto.plano <= 3 ? bruto.plano : null,
    casos: lista(bruto.casos, limparCaso), inventario: lista(bruto.inventario, limparItem),
    fotos: bruto.fotos && typeof bruto.fotos === 'object' ? bruto.fotos : {},
  };
}

/** Troca só o que o arquivo traz: um arquivo com a apólice não apaga o inventário. */
export async function restaurarCopia(c) {
  let ok = true;
  if (c.apolice) ok = gravarApolice(c.apolice) && ok;
  if (c.plano !== null) ok = gravarPlano(c.plano) && ok;
  if (c.casos.length) ok = gravarCasos(c.casos) && ok;
  if (c.inventario.length) {
    for (const id of new Set(c.inventario.flatMap((i) => i.fotos))) {
      const b = deDataUrl(c.fotos[id]);
      if (b) await naLoja('readwrite', (l) => l.put(b, id));
    }
    ok = gravarInventario(c.inventario) && ok;
    await varrerFotos();
  }
  return ok;
}

export async function apagarTudo() {
  for (const c of Object.values(CHAVES)) gravar(c, null);
  await naLoja('readwrite', (l) => l.clear()).catch(() => {});
}
