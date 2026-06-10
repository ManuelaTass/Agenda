import { useState } from "react";
import { useGetContact, useDeleteContact, getListContactsQueryKey, getGetContactStatsQueryKey, getGetContactQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ContactForm } from "./contact-form";
import { Loader2, Mail, Phone, Calendar, Trash2, Edit2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { getAvatarStyle } from "@/pages/home";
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
        <Loader2 className="w-10 h-10 animate-spin text-primary/60" />
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="text-center py-12 text-destructive bg-destructive/5 rounded-2xl">
        <p className="font-medium">Erro ao carregar o contato.</p>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="animate-in fade-in zoom-in-95 duration-300">
        <div className="mb-8">
          <h2 className="text-3xl font-serif font-bold text-foreground">Editar Contato</h2>
          <p className="text-muted-foreground text-base mt-2">Atualize as informações de <span className="font-semibold text-foreground">{contact.nome}</span>.</p>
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
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-400">
      <div className="flex flex-col gap-6 mb-10">
        <div className="flex items-center justify-between">
          <div 
            className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold font-serif shadow-lg"
            style={getAvatarStyle(contact.nome)}
          >
            {initials}
          </div>
          <div className="flex items-center gap-2">
            <Button data-testid="button-editar" variant="outline" size="icon" className="h-10 w-10 rounded-full border-border/60 hover:bg-secondary/80 hover:text-primary transition-colors" onClick={() => setIsEditing(true)}>
              <Edit2 className="w-4 h-4" />
              <span className="sr-only">Editar</span>
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button data-testid="button-excluir" variant="outline" size="icon" className="h-10 w-10 rounded-full border-border/60 text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors">
                  <Trash2 className="w-4 h-4" />
                  <span className="sr-only">Excluir</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl border-border/50 shadow-xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-serif text-2xl">Excluir Contato?</AlertDialogTitle>
                  <AlertDialogDescription className="text-base">
                    Isso vai excluir permanentemente <strong className="text-foreground">{contact.nome}</strong> da sua agenda. Essa ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="mt-4 gap-2">
                  <AlertDialogCancel className="rounded-full">Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    data-testid="button-confirmar-exclusao"
                    onClick={handleDelete}
                    className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-md"
                  >
                    {deleteContact.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Excluir"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div>
          <h2 className="text-4xl font-serif font-bold text-foreground tracking-tight leading-none mb-3">
            {contact.nome}
          </h2>
          <p className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
            <Calendar className="w-4 h-4" />
            Adicionado em {format(new Date(contact.createdAt), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
      </div>

      <div className="space-y-6 bg-gradient-to-b from-card to-card/50 border border-border/60 rounded-3xl p-7 shadow-sm">
        <div className="flex items-start gap-5">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 shadow-inner">
            <Phone className="w-5 h-5 text-primary" />
          </div>
          <div className="pt-1">
            <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Telefone</p>
            <p className="text-xl font-bold tracking-wide text-foreground">
              <a href={`tel:${contact.telefone}`} className="hover:text-primary transition-colors hover:underline underline-offset-4 decoration-primary/30">
                {contact.telefone}
              </a>
            </p>
          </div>
        </div>

        <div className="w-full h-px bg-border/40" />

        <div className="flex items-start gap-5">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 shadow-inner">
            <Mail className="w-5 h-5 text-primary" />
          </div>
          <div className="pt-1">
            <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">E-mail</p>
            {contact.email ? (
              <p className="text-xl font-semibold text-foreground">
                <a href={`mailto:${contact.email}`} className="hover:text-primary transition-colors hover:underline underline-offset-4 decoration-primary/30">
                  {contact.email}
                </a>
              </p>
            ) : (
              <p className="text-lg italic text-muted-foreground mt-1">E-mail não informado</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
