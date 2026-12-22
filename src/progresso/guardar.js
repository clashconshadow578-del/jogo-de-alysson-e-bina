// Lê e grava o progresso no navegador. Se o navegador não deixar, o jogo segue sem salvar.
import { carregarSave } from './progresso.js';

const CHAVE = 'prilili-masmorra-v1';
export function ler() { try { return carregarSave(localStorage.getItem(CHAVE)); } catch { return carregarSave(null); } }
export function gravar(save) { try { localStorage.setItem(CHAVE, JSON.stringify(save)); return true; } catch { return false; } }
