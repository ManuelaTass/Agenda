import { useState } from "react";
import { useGetContact, useDeleteContact, getListContactsQueryKey, getGetContactStatsQueryKey, getGetContactQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ContactForm } from "./contact-form";
import { Loader2, Mail, Phone, Calendar, Trash2, Edit2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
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
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: contact, isLoading, error } = useGetContact(id, {
    query: {
      enabled: !!id,
      queryKey: getGetContactQueryKey(id),
    },
  });

  const deleteContact = useDeleteContact();

  const handleDelete = () => {
    deleteContact.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
          toast({ title: "Contato excluído" });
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
      <div className="flex justify-center items-center h-48">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="text-center py-8 text-destructive">
        <p>Erro ao carregar o contato.</p>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="animate-in fade-in zoom-in-95 duration-200">
        <div className="mb-6">
          <h2 className="text-2xl font-serif font-semibold">Editar Contato</h2>
          <p className="text-muted-foreground text-sm">Atualize as informações de {contact.nome}.</p>
        </div>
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

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-medium font-serif border border-primary/20 shadow-sm">
            {initials}
          </div>
          <div>
            <h2 className="text-3xl font-serif font-semibold text-foreground tracking-tight">
              {contact.nome}
            </h2>
            <p className="text-muted-foreground flex items-center gap-1.5 mt-1 text-sm">
              <Calendar className="w-3.5 h-3.5" />
              Adicionado em {format(new Date(contact.createdAt), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button data-testid="button-editar" variant="outline" size="icon" onClick={() => setIsEditing(true)}>
            <Edit2 className="w-4 h-4" />
            <span className="sr-only">Editar</span>
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button data-testid="button-excluir" variant="outline" size="icon" className="text-destructive hover:text-destructive">
                <Trash2 className="w-4 h-4" />
                <span className="sr-only">Excluir</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir Contato?</AlertDialogTitle>
                <AlertDialogDescription>
                  Isso vai excluir permanentemente {contact.nome} da sua agenda. Essa ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  data-testid="button-confirmar-exclusao"
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteContact.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Excluir"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="space-y-6 bg-card border border-border/50 rounded-xl p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
            <Phone className="w-4 h-4 text-secondary-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">Telefone</p>
            <p className="text-lg font-medium tracking-wide">
              <a href={`tel:${contact.telefone}`} className="hover:text-primary transition-colors hover:underline underline-offset-4">
                {contact.telefone}
              </a>
            </p>
          </div>
        </div>

        <div className="w-full h-px bg-border/40" />

        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4 text-secondary-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">E-mail</p>
            {contact.email ? (
              <p className="text-lg font-medium">
                <a href={`mailto:${contact.email}`} className="hover:text-primary transition-colors hover:underline underline-offset-4">
                  {contact.email}
                </a>
              </p>
            ) : (
              <p className="text-lg italic text-muted-foreground">E-mail não informado</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
