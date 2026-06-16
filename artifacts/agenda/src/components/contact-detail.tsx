import { useState } from "react";
import {
  useGetContact,
  useDeleteContact,
  getListContactsQueryKey,
  getGetContactStatsQueryKey,
  getGetContactQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ContactForm } from "./contact-form";
import { Loader2, Mail, Phone, CalendarDays, Trash2, Pencil, ArrowLeft, Copy, Check } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { getAvatarClass } from "@/pages/home";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ContactDetailProps {
  id: number;
  onClose?: () => void;
}

export function ContactDetail({ id, onClose }: ContactDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState<"phone" | "email" | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contact, isLoading, error } = useGetContact(id, {
    query: { enabled: !!id, queryKey: getGetContactQueryKey(id) },
  });

  const deleteContact = useDeleteContact();

  const copyToClipboard = (text: string, field: "phone" | "email") => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const handleDelete = () => {
    deleteContact.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
          toast({ title: "Contato excluído com sucesso" });
          onClose?.();
        },
        onError: () => {
          toast({ title: "Erro ao excluir contato", variant: "destructive" });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="py-8 text-sm text-destructive bg-destructive/5 rounded-md px-4 text-center">
        Erro ao carregar contato. Tente novamente.
      </div>
    );
  }

  if (isEditing) {
    return (
      <div>
        <button
          onClick={() => setIsEditing(false)}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar aos detalhes
        </button>
        <h2 className="text-sm font-semibold text-foreground mb-4">Editar Contato</h2>
        <ContactForm
          contactId={contact.id}
          initialData={{
            nome: contact.nome,
            telefone: contact.telefone,
            email: contact.email || "",
          }}
          onSuccess={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  const initials = contact.nome
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const createdDate = format(new Date(contact.createdAt), "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  const updatedDate = format(new Date(contact.updatedAt), "d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR });
  const wasUpdated = contact.updatedAt !== contact.createdAt;

  return (
    <div>
      {/* Avatar + nome + ações */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center text-lg font-semibold ${getAvatarClass(contact.nome, false)}`}
          >
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground leading-tight">{contact.nome}</h2>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <CalendarDays className="w-3 h-3" />
              Adicionado em {createdDate}
            </p>
            {wasUpdated && (
              <p className="text-xs text-muted-foreground mt-0.5 pl-4">
                Atualizado em {updatedDate}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            data-testid="button-editar"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Editar contato"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span className="sr-only">Editar</span>
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                data-testid="button-excluir"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                title="Excluir contato"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="sr-only">Excluir</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-base">Excluir contato?</AlertDialogTitle>
                <AlertDialogDescription className="text-sm">
                  <strong>{contact.nome}</strong> será removido permanentemente da agenda.
                  Essa ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="text-sm h-8">Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  data-testid="button-confirmar-exclusao"
                  onClick={handleDelete}
                  className="text-sm h-8 bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteContact.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    "Excluir"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Informações de contato */}
      <div className="border rounded-md divide-y overflow-hidden bg-white">
        {/* Telefone */}
        <div className="flex items-center gap-3 px-4 py-3">
          <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-muted-foreground mb-0.5">Telefone</p>
            <a
              href={`tel:${contact.telefone}`}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              {contact.telefone}
            </a>
          </div>
          <button
            title="Copiar telefone"
            onClick={() => copyToClipboard(contact.telefone, "phone")}
            className="ml-auto shrink-0 p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            {copied === "phone" ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* E-mail */}
        <div className="flex items-center gap-3 px-4 py-3">
          <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-muted-foreground mb-0.5">E-mail</p>
            {contact.email ? (
              <a
                href={`mailto:${contact.email}`}
                className="text-sm font-medium text-foreground hover:text-primary transition-colors break-all"
              >
                {contact.email}
              </a>
            ) : (
              <span className="text-sm text-muted-foreground italic">Não informado</span>
            )}
          </div>
          {contact.email && (
            <button
              title="Copiar e-mail"
              onClick={() => copyToClipboard(contact.email!, "email")}
              className="ml-auto shrink-0 p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              {copied === "email" ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
