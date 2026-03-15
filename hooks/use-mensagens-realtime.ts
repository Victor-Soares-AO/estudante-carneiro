"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { ChatMensagem } from "@/lib/chat";

interface UseMensagensRealtimeParams {
  conversaId: string;
  userId: string;
  aulaId: string;
  initialMensagens: ChatMensagem[];
}

interface UseMensagensRealtimeResult {
  mensagens: ChatMensagem[];
  aLigar: boolean;
  aEnviar: boolean;
  enviarMensagem: (conteudo: string) => Promise<{ ok: boolean; error?: string }>;
}

function mergeMensagem(lista: ChatMensagem[], mensagem: ChatMensagem) {
  const existe = lista.some((item) => item.id === mensagem.id);
  const proxima = existe ? lista.map((item) => (item.id === mensagem.id ? mensagem : item)) : [...lista, mensagem];
  return proxima.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export function useMensagensRealtime({
  conversaId,
  userId,
  aulaId,
  initialMensagens,
}: UseMensagensRealtimeParams): UseMensagensRealtimeResult {
  const supabase = useMemo(() => createClient(), []);
  const [mensagens, setMensagens] = useState<ChatMensagem[]>(initialMensagens);
  const [aLigar, setALigar] = useState(true);
  const [aEnviar, setAEnviar] = useState(false);

  useEffect(() => {
    let active = true;

    async function marcarComoLidas() {
      await supabase
        .from("mensagens")
        .update({ lida: true })
        .eq("conversa_id", conversaId)
        .eq("lida", false)
        .neq("remetente_id", userId);

      await supabase
        .from("notificacoes")
        .update({ lida: true })
        .eq("utilizador_id", userId)
        .eq("tipo", "nova_mensagem")
        .eq("aula_id", aulaId)
        .eq("lida", false);

      if (!active) return;
      setMensagens((prev) =>
        prev.map((msg) => (msg.remetente_id !== userId && !msg.lida ? { ...msg, lida: true } : msg)),
      );
    }

    marcarComoLidas();

    return () => {
      active = false;
    };
  }, [aulaId, conversaId, supabase, userId]);

  useEffect(() => {
    const channel = supabase
      .channel(`mensagens:${conversaId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "mensagens",
          filter: `conversa_id=eq.${conversaId}`,
        },
        (payload) => {
          const novaMensagem = payload.new as ChatMensagem;
          setMensagens((prev) => mergeMensagem(prev, novaMensagem));

          if (novaMensagem.remetente_id !== userId && !novaMensagem.lida) {
            void supabase.from("mensagens").update({ lida: true }).eq("id", novaMensagem.id);
            void supabase
              .from("notificacoes")
              .update({ lida: true })
              .eq("utilizador_id", userId)
              .eq("tipo", "nova_mensagem")
              .eq("aula_id", aulaId)
              .eq("lida", false);
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "mensagens",
          filter: `conversa_id=eq.${conversaId}`,
        },
        (payload) => {
          const mensagemActualizada = payload.new as ChatMensagem;
          setMensagens((prev) => mergeMensagem(prev, mensagemActualizada));
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setALigar(false);
        }

        if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setALigar(true);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [aulaId, conversaId, supabase, userId]);

  async function enviarMensagem(conteudo: string) {
    const texto = conteudo.trim();
    if (!texto) return { ok: false as const, error: "Mensagem vazia." };

    const tempId = `temp-${Date.now()}`;
    const createdAt = new Date().toISOString();
    const tempMensagem: ChatMensagem = {
      id: tempId,
      conversa_id: conversaId,
      remetente_id: userId,
      conteudo: texto,
      lida: false,
      created_at: createdAt,
    };

    setMensagens((prev) => mergeMensagem(prev, tempMensagem));
    setAEnviar(true);

    const { data, error } = await supabase
      .from("mensagens")
      .insert({
        conversa_id: conversaId,
        remetente_id: userId,
        conteudo: texto,
      })
      .select("id, conversa_id, remetente_id, conteudo, lida, created_at")
      .single<ChatMensagem>();

    setAEnviar(false);

    if (error) {
      setMensagens((prev) => prev.filter((item) => item.id !== tempId));
      return { ok: false as const, error: "Não foi possível enviar a mensagem." };
    }

    if (data) {
      setMensagens((prev) =>
        mergeMensagem(
          prev
            .filter((item) => item.id !== tempId)
            .map((item) => (item.id === data.id ? data : item)),
          data,
        ),
      );
    }

    return { ok: true as const };
  }

  return {
    mensagens,
    aLigar,
    aEnviar,
    enviarMensagem,
  };
}
