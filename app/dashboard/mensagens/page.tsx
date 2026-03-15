import { MessageCircleMore } from "lucide-react";

export default async function MensagensPage() {
  return (
    <section className="flex h-full min-h-[70vh] items-center justify-center border-l bg-muted/20 p-8">
      <div className="max-w-sm text-center">
        <MessageCircleMore className="mx-auto mb-3 size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Selecciona uma conversa para começar.</p>
      </div>
    </section>
  );
}
