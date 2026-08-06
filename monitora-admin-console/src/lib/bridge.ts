import { invoke as tauriInvoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type { Alerta, Heartbeat, Servico, StatusConexao } from "@/types/monitora";

export interface ConexaoSalva {
  id: string;
  nome: string;
  url: string;
}

/**
 * Ponto único de contato com o processo principal (Rust).
 * A UI nunca fala diretamente com a "conexão" — ela chama comandos e
 * escuta eventos, exatamente como descrito na seção 6.4 da especificação
 * (WebSocket mantido no main process, repassado por IPC).
 * 
 * 
 */


function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  console.debug(`[invoke] ${cmd}`, args);
  return tauriInvoke<T>(cmd, args);
}
export const bridge = {
  autenticar: (email: string, senha: string) =>
    tauriInvoke<boolean>("autenticar", { email, senha }),

  listarServicos: () => tauriInvoke<Servico[]>("listar_servicos"),

  listarAlertas: () => tauriInvoke<Alerta[]>("listar_alertas"),

  resolverAlerta: (id: string) => tauriInvoke<boolean>("resolver_alerta", { id }),

  statusConexao: () => tauriInvoke<StatusConexao>("status_conexao"),

  listarConexoes: () => tauriInvoke<ConexaoSalva[]>("listar_conexoes"),

  salvarConexao: (nome: string, url: string) =>
    tauriInvoke<ConexaoSalva[]>("salvar_conexao", { nome, url }),

  atualizarConexao: (id: string, nome: string, url: string) =>
    tauriInvoke<ConexaoSalva[]>("atualizar_conexao", { id, nome, url }),

  deletarConexao: (id: string) => tauriInvoke<ConexaoSalva[]>("deletar_conexao", { id }),

  conectarWebSocket: (url: string) => tauriInvoke<boolean>("conectar_websocket", { url }),

  desconectarWebSocket: () => tauriInvoke<boolean>("desconectar_websocket"),

  onConexaoStatus(cb: (status: StatusConexao) => void): Promise<UnlistenFn> {
    return listen<StatusConexao>("conexao:status", (e) => cb(e.payload));
  },

  onServicosSincronizados(cb: (servicos: Servico[]) => void): Promise<UnlistenFn> {
    return listen<Servico[]>("servicos:sincronizados", (e) => cb(e.payload));
  },

  onHeartbeatRecebido(cb: (servicoId: string, hb: Heartbeat) => void): Promise<UnlistenFn> {
    return listen<[string, Heartbeat]>("heartbeat:recebido", (e) =>
      cb(e.payload[0], e.payload[1]),
    );
  },

  onAlertaNovo(cb: (alerta: Alerta) => void): Promise<UnlistenFn> {
    return listen<Alerta>("alerta:novo", (e) => cb(e.payload));
  },


  
};
