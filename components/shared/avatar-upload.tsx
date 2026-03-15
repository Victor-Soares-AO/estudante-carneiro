"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

interface SharedAvatarUploadProps {
  userId: string;
  nome: string;
  avatarUrl: string | null;
  onAvatarChange?: (url: string) => void;
}

function initialsFromName(nome: string) {
  return nome
    .split(" ")
    .map((parte) => parte[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function SharedAvatarUpload({ userId, nome, avatarUrl, onAvatarChange }: SharedAvatarUploadProps) {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(avatarUrl);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setError(null);
    setIsUploading(true);

    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/avatar.${ext}`;
      const supabase = createClient();

      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      const publicUrl = data.publicUrl;

      const { error: profileError } = await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", userId);
      if (profileError) throw profileError;

      setPreview(publicUrl);
      onAvatarChange?.(publicUrl);
      router.refresh();
    } catch {
      setError("Não foi possível carregar a foto. Tenta novamente.");
      setPreview(avatarUrl);
    } finally {
      setIsUploading(false);
      event.target.value = "";
      URL.revokeObjectURL(objectUrl);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-20">
        <AvatarImage src={preview ?? undefined} alt={nome} />
        <AvatarFallback className="text-lg">{initialsFromName(nome)}</AvatarFallback>
      </Avatar>

      <div className="space-y-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
          Alterar foto
        </Button>
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
      </div>
    </div>
  );
}
