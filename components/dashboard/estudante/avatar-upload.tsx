"use client";

"use client";

import { SharedAvatarUpload } from "@/components/shared/avatar-upload";

interface AvatarUploadProps {
  userId: string;
  nome: string;
  avatarUrl: string | null;
  onAvatarChange?: (url: string) => void;
}

export function AvatarUpload({ userId, nome, avatarUrl, onAvatarChange }: AvatarUploadProps) {
  return <SharedAvatarUpload userId={userId} nome={nome} avatarUrl={avatarUrl} onAvatarChange={onAvatarChange} />;
}
