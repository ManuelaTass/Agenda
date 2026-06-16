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
import {
  Loader2,
  Mail,
  Phone,
  CalendarDays,
  Trash2,
  Pencil,
  ArrowLeft,
  Copy,
  Check,
  PhoneCall,
  Send,
  FileText,
  Clock,
  StickyNote,
} from "lucide-react";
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
import { cn } from "@/lib/utils";

interface ContactDetailProps {
  id: number;
  onClose?: () => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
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
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error || !contact) {
    return (
      <div className="py-8 text-sm text-destructive bg-destructive/5 rounded-lg px-4 text-center">
        Erro ao carregar contato. Tente novamente.
      </div>
    );
  }

  if (isEditing) {
    return (
      <div>
        <button
          onClick={() => setIsEditing(false)}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar aos detalhes
        </button>

        {/* Preview do avatar no modo edição */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b">
          <div
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold",
              getAvatarClass(contact.nome, false)
            )}
          >
            {getInitials(contact.nome)}
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-800">{contact.nome}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Editando informações do contato</p>
          </div>
        </div>

        <ContactForm
          contactId={contact.id}
          initialData={{
            nome: contact.nome,
            telefone: contact.telefone,
            email: contact.email || "",
            notas: contact.notas ?? "",
          }}
          onSuccess={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  const initials = getInitials(contact.nome);
  const createdDate = format(new Date(contact.createdAt), "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  const updatedDate = format(new Date(contact.updatedAt), "d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR });
  const wasUpdated = contact.updatedAt !== contact.createdAt;

  return (
    <div className="space-y-6">
      {/* ── Cabeçalho ── */}
      <div className="flex items-start gap-5">
        <div
          className={cn(
            "w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0",
            getAvatarClass(contact.nome, false)
          )}
        >
          {initials}
        </div>

        <div className="flex-1 min-w-0 pt-1">
          <h2 className="text-2xl font-bold text-slate-800 leading-tight">{contact.nome}</h2>
          <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5" />
            Adicionado em {createdDate}
          </p>
        </div>

        {/* Ações de gestão */}
        <div className="flex items-center gap-1 pt-1 shrink-0">
          <Button
            data-testid="button-editar"
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5 text-slate-600"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="w-3.5 h-3.5" />
            Editar
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                data-testid="button-excluir"
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Excluir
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
                    "Excluir permanentemente"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* ── Ações rápidas ── */}
      <div className="grid grid-cols-2 gap-2">
        <a
          href={`tel:${contact.telefone}`}
          className="flex items-center justify-center gap-2 h-10 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
        >
          <PhoneCall className="w-4 h-4 text-green-600" />
          Ligar
        </a>
        <a
          href={`mailto:${contact.email}`}
          className="flex items-center justify-center gap-2 h-10 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
        >
          <Send className="w-4 h-4 text-indigo-600" />
          Enviar e-mail
        </a>
      </div>

      {/* ── Informações de contato ── */}
      <div>
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Informações de contato
        </p>
        <div className="border rounded-xl divide-y overflow-hidden bg-white">
          {/* Telefone */}
          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
              <Phone className="w-4 h-4 text-green-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-slate-400 mb-0.5">Telefone</p>
              <a
                href={`tel:${contact.telefone}`}
                className="text-sm font-semibold text-slate-800 hover:text-indigo-600 transition-colors"
              >
                {contact.telefone}
              </a>
            </div>
            <button
              title="Copiar telefone"
              onClick={() => copyToClipboard(contact.telefone, "phone")}
              className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              {copied === "phone" ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* E-mail */}
          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-slate-400 mb-0.5">E-mail</p>
              {contact.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="text-sm font-semibold text-slate-800 hover:text-indigo-600 transition-colors break-all"
                >
                  {contact.email}
                </a>
              ) : (
                <span className="text-sm text-slate-400 italic">Não informado</span>
              )}
            </div>
            {contact.email && (
              <button
                title="Copiar e-mail"
                onClick={() => copyToClipboard(contact.email!, "email")}
                className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                {copied === "email" ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Observações ── */}
      <div>
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Observações
        </p>
        <div className="border rounded-xl overflow-hidden bg-white">
          <div className="flex items-start gap-3 px-4 py-3.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0 mt-0.5">
              <StickyNote className="w-4 h-4 text-amber-500" />
            </div>
            <div className="flex-1 min-w-0">
              {contact.notas ? (
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {contact.notas}
                </p>
              ) : (
                <div className="flex items-center gap-2">
                  <p className="text-sm text-slate-400 italic">Nenhuma observação registrada.</p>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-xs text-indigo-500 hover:text-indigo-700 hover:underline underline-offset-2 transition-colors"
                  >
                    Adicionar
                  </button>
                </div>
              )}
            </div>
            {contact.notas && (
              <button
                onClick={() => setIsEditing(true)}
                className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                title="Editar observações"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Histórico ── */}
      <div>
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Histórico
        </p>
        <div className="border rounded-xl divide-y overflow-hidden bg-white">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4 text-slate-500" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Data de cadastro</p>
              <p className="text-sm font-medium text-slate-700">{createdDate}</p>
            </div>
          </div>

          {wasUpdated && (
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-slate-500" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Última atualização</p>
                <p className="text-sm font-medium text-slate-700">{updatedDate}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-slate-500" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400">ID do registro</p>
              <p className="text-sm font-medium text-slate-700 font-mono">#{contact.id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
