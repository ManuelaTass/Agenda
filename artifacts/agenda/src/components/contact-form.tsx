import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCreateContact, useUpdateContact, getListContactsQueryKey, getGetContactStatsQueryKey, getGetContactQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

const formSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  telefone: z.string().min(1, "Telefone é obrigatório"),
  email: z.string().email("E-mail inválido").or(z.literal("")).optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ContactFormProps {
  contactId?: number;
  initialData?: {
    nome: string;
    telefone: string;
    email: string;
  };
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ContactForm({ contactId, initialData, onSuccess, onCancel }: ContactFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!contactId;

  const createContact = useCreateContact();
  const updateContact = useUpdateContact();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: initialData?.nome || "",
      telefone: initialData?.telefone || "",
      email: initialData?.email || "",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        nome: initialData.nome || "",
        telefone: initialData.telefone || "",
        email: initialData.email || "",
      });
    }
  }, [initialData, form]);

  const onSubmit = (data: FormValues) => {
    if (isEditing) {
      updateContact.mutate(
        { id: contactId, data },
        {
          onSuccess: (updatedContact) => {
            queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });
            queryClient.setQueryData(getGetContactQueryKey(contactId), updatedContact);

            toast({ title: "Contato atualizado" });
            onSuccess?.();
          },
          onError: () => {
            toast({ title: "Erro ao atualizar contato", variant: "destructive" });
          },
        }
      );
    } else {
      createContact.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetContactStatsQueryKey() });

            toast({ title: "Contato adicionado" });
            onSuccess?.();
          },
          onError: () => {
            toast({ title: "Erro ao adicionar contato", variant: "destructive" });
          },
        }
      );
    }
  };

  const isPending = createContact.isPending || updateContact.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          control={form.control}
          name="nome"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome</FormLabel>
              <FormControl>
                <Input data-testid="input-nome" placeholder="Maria Silva" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="telefone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefone</FormLabel>
              <FormControl>
                <Input data-testid="input-telefone" placeholder="(11) 99999-0000" type="tel" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-mail (Opcional)</FormLabel>
              <FormControl>
                <Input data-testid="input-email" placeholder="maria@exemplo.com" type="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          {onCancel && (
            <Button data-testid="button-cancelar" type="button" variant="outline" onClick={onCancel} disabled={isPending}>
              Cancelar
            </Button>
          )}
          <Button data-testid="button-salvar" type="submit" disabled={isPending} className="min-w-24">
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : isEditing ? "Salvar" : "Adicionar"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
