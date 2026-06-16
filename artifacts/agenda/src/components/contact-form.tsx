import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateContact,
  useUpdateContact,
  getListContactsQueryKey,
  getGetContactStatsQueryKey,
  getGetContactQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertCircle, User, Phone, Mail, FileText } from "lucide-react";
import { useState, useEffect } from "react";
import { getAvatarClass } from "@/pages/home";
import { cn } from "@/lib/utils";

const NOTAS_MAX = 500;

const formSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  telefone: z.string().min(1, "Telefone é obrigatório"),
  email: z.string().min(1, "E-mail é obrigatório").email("E-mail inválido"),
  notas: z.string().max(NOTAS_MAX, `Máximo de ${NOTAS_MAX} caracteres`).optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ContactFormProps {
  contactId?: number;
  initialData?: { nome: string; telefone: string; email: string; notas?: string };
  onSuccess?: () => void;
  onCancel?: () => void;
}

function getDuplicateMessage(error: unknown): string | null {
  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    (error as { status: number }).status === 409
  ) {
    const data = (error as { data?: { error?: string } }).data;
    return data?.error ?? "Este contato já está cadastrado.";
  }
  return null;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

export function ContactForm({
  contactId,
  initialData,
  onSuccess,
  onCancel,
}: ContactFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!contactId;
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const createContact = useCreateContact();
  const updateContact = useUpdateContact();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: initialData?.nome || "",
      telefone: initialData?.telefone || "",
      email: initialData?.email || "",
      notas: initialData?.notas || "",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        nome: initialData.nome || "",
        telefone: initialData.telefone || "",
        email: initialData.email || "",
        notas: initialData.notas || "",
      });
    }
  }, [initialData, form]);

  const watchedNome = form.watch("nome");
  const watchedNotas = form.watch("notas") || "";

  const onSubmit = (data: FormValues) => {
    setDuplicateError(null);
    const payload = {
      nome: data.nome,
      telefone: data.telefone,
      email: data.email,
      notas: data.notas || undefined,
    };

    if (isEditing) {
      updateContact.mutate(
        { id: contactId, data: payload },
        {
          onSuccess: (updatedContact) => {
            queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
            queryClient.setQueryData(getGetContactQueryKey(contactId), updatedContact);
            toast({ title: "Contato atualizado com sucesso" });
            onSuccess?.();
          },
          onError: (error) => {
            const msg = getDuplicateMessage(error);
            if (msg) {
              setDuplicateError(msg);
            } else {
              toast({ title: "Erro ao atualizar contato", variant: "destructive" });
            }
          },
        }
      );
    } else {
      createContact.mutate(
        { data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
            toast({ title: "Contato cadastrado com sucesso" });
            onSuccess?.();
          },
          onError: (error) => {
            const msg = getDuplicateMessage(error);
            if (msg) {
              setDuplicateError(msg);
            } else {
              toast({ title: "Erro ao cadastrar contato", variant: "destructive" });
            }
          },
        }
      );
    }
  };

  const isPending = createContact.isPending || updateContact.isPending;
  const hasName = watchedNome.trim().length > 0;
  const initials = hasName ? getInitials(watchedNome) : null;
  const avatarClass = hasName ? getAvatarClass(watchedNome, false) : "";

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5"
        onChange={() => duplicateError && setDuplicateError(null)}
      >
        {/* Avatar preview ao digitar o nome */}
        {!isEditing && (
          <div className="flex items-center gap-3 pb-4 border-b">
            <div
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 transition-all",
                hasName ? avatarClass : "bg-slate-100 text-slate-300"
              )}
            >
              {initials ?? <User className="w-5 h-5" />}
            </div>
            <div>
              <p className={cn("text-sm font-semibold", hasName ? "text-slate-800" : "text-slate-400")}>
                {watchedNome || "Nome do contato"}
              </p>
              <p className="text-xs text-slate-400">Novo contato</p>
            </div>
          </div>
        )}

        {/* Aviso de duplicata */}
        {duplicateError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
            <span>{duplicateError}</span>
          </div>
        )}

        {/* Seção: Informações básicas */}
        <div className="space-y-4">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Informações básicas
          </p>

          <FormField
            control={form.control}
            name="nome"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <User className="w-3 h-3" />
                  Nome completo
                </FormLabel>
                <FormControl>
                  <Input
                    data-testid="input-nome"
                    placeholder="Ex: Maria Silva"
                    className="h-9 text-sm"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="telefone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <Phone className="w-3 h-3" />
                    Telefone
                  </FormLabel>
                  <FormControl>
                    <Input
                      data-testid="input-telefone"
                      placeholder="(11) 99999-0000"
                      type="tel"
                      className="h-9 text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <Mail className="w-3 h-3" />
                    E-mail
                  </FormLabel>
                  <FormControl>
                    <Input
                      data-testid="input-email"
                      placeholder="maria@email.com"
                      type="email"
                      className="h-9 text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Seção: Observações */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Observações
          </p>

          <FormField
            control={form.control}
            name="notas"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <FileText className="w-3 h-3" />
                  Notas adicionais
                  <span className="text-slate-400 font-normal">(opcional)</span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    data-testid="input-notas"
                    placeholder="Ex: Contato do trabalho, melhor horário após as 18h..."
                    className="text-sm resize-none min-h-[90px]"
                    {...field}
                  />
                </FormControl>
                <div className="flex items-center justify-between">
                  <FormMessage className="text-xs" />
                  <span
                    className={cn(
                      "text-[11px] ml-auto",
                      watchedNotas.length > NOTAS_MAX * 0.9
                        ? "text-amber-500"
                        : "text-slate-400"
                    )}
                  >
                    {watchedNotas.length}/{NOTAS_MAX}
                  </span>
                </div>
              </FormItem>
            )}
          />
        </div>

        {/* Botões */}
        <div className="flex justify-end gap-2 pt-2 border-t">
          {onCancel && (
            <Button
              data-testid="button-cancelar"
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              disabled={isPending}
              className="h-8 text-sm"
            >
              Cancelar
            </Button>
          )}
          <Button
            data-testid="button-salvar"
            type="submit"
            size="sm"
            disabled={isPending}
            className="h-8 text-sm min-w-24 bg-indigo-600 hover:bg-indigo-500 text-white border-0"
          >
            {isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isEditing ? (
              "Salvar alterações"
            ) : (
              "Cadastrar"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
