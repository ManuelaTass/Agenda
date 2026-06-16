import { useState, useMemo } from "react";
import {
  useListContacts,
  useGetContactStats,
  getListContactsQueryKey,
  getGetContactStatsQueryKey,
} from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ContactForm } from "@/components/contact-form";
import { ContactDetail } from "@/components/contact-detail";
import { Search, Plus, Download, Loader2, Users, BookOpen } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export const AVATAR_CLASSES = [
  "bg-indigo-500/20 text-indigo-300",
  "bg-emerald-500/20 text-emerald-300",
  "bg-amber-500/20 text-amber-300",
  "bg-rose-500/20 text-rose-300",
  "bg-sky-500/20 text-sky-300",
  "bg-violet-500/20 text-violet-300",
  "bg-teal-500/20 text-teal-300",
];

export const AVATAR_CLASSES_LIGHT = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-teal-100 text-teal-700",
];

export function getAvatarClass(name: string, dark = false): string {
  const idx = (name.charCodeAt(0) || 0) % AVATAR_CLASSES.length;
  return dark ? AVATAR_CLASSES[idx] : AVATAR_CLASSES_LIGHT[idx];
}

export default function Home() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState<number | null>(null);
  const isMobile = useIsMobile();

  const { data: contacts, isLoading } = useListContacts(
    { search: debouncedSearch || undefined },
    { query: { queryKey: getListContactsQueryKey({ search: debouncedSearch || undefined }) } }
  );

  const { data: stats } = useGetContactStats({
    query: { queryKey: getGetContactStatsQueryKey() },
  });

  const groupedContacts = useMemo(() => {
    if (!contacts || contacts.length === 0) return {} as Record<string, typeof contacts>;
    const groups: Record<string, typeof contacts> = {};
    for (const contact of contacts) {
      const letter = contact.nome[0]?.toUpperCase() || "#";
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(contact);
    }
    return groups;
  }, [contacts]);

  const sortedLetters = useMemo(
    () => Object.keys(groupedContacts).sort(),
    [groupedContacts]
  );

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      {/* Sidebar escuro */}
      <aside className="w-64 lg:w-72 shrink-0 bg-slate-900 flex flex-col overflow-hidden">
        {/* Logo / título */}
        <div className="h-12 flex items-center gap-2.5 px-4 border-b border-slate-700/60 shrink-0">
          <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" strokeWidth={2.5} />
          <span className="text-sm font-semibold text-white tracking-tight">Agenda Telefônica</span>
        </div>

        {/* Stats */}
        {stats && (
          <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center gap-3 text-xs text-slate-400 shrink-0">
            <span>
              <span data-testid="text-total-contatos" className="font-semibold text-slate-200">{stats.total}</span> contatos
            </span>
            <span className="text-slate-600">·</span>
            <span>
              <span data-testid="text-contatos-recentes" className="font-semibold text-slate-200">{stats.todayCount}</span> adicionados hoje
            </span>
          </div>
        )}

        {/* Busca */}
        <div className="px-3 py-2.5 border-b border-slate-700/60 shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
            <Input
              data-testid="input-busca"
              placeholder="Buscar contato..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 text-sm bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        {/* Lista de contatos agrupada por letra */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
            </div>
          ) : contacts && contacts.length > 0 ? (
            sortedLetters.map((letter) => (
              <div key={letter}>
                {/* Cabeçalho da letra — sticky */}
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-500 tracking-widest sticky top-0 bg-slate-900 z-10 select-none">
                  {letter}
                </div>

                {groupedContacts[letter]?.map((contact) => {
                  const initials = contact.nome
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();
                  const isSelected = selectedContactId === contact.id;
                  return (
                    <button
                      key={contact.id}
                      data-testid={`button-contato-${contact.id}`}
                      onClick={() => setSelectedContactId(contact.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors border-b border-slate-800 border-l-2",
                        isSelected
                          ? "bg-slate-800 border-l-indigo-400"
                          : "hover:bg-slate-800/60 border-l-transparent"
                      )}
                    >
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
                          getAvatarClass(contact.nome, true)
                        )}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={cn(
                          "text-sm truncate",
                          isSelected ? "font-semibold text-white" : "font-medium text-slate-300"
                        )}>
                          {contact.nome}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{contact.telefone}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))
          ) : (
            <div className="px-4 py-8 text-center">
              <p className="text-xs text-slate-500 mb-2">
                {search ? "Nenhum resultado para a busca." : "Nenhum contato cadastrado."}
              </p>
              {!search && (
                <button
                  onClick={() => setIsAddOpen(true)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline underline-offset-2 transition-colors"
                >
                  Adicionar primeiro contato
                </button>
              )}
            </div>
          )}
        </div>

        {/* Botões no rodapé da sidebar */}
        <div className="px-3 py-3 border-t border-slate-700/60 flex gap-2 shrink-0">
          <a
            data-testid="button-exportar-sql"
            href="/api/contacts/export"
            download="banco.sql"
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded text-xs font-medium text-slate-400 border border-slate-700 hover:text-slate-200 hover:border-slate-600 transition-colors"
          >
            <Download className="w-3 h-3" />
            Exportar .sql
          </a>
          <Button
            data-testid="button-novo-contato"
            size="sm"
            className="flex-1 h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white border-0"
            onClick={() => setIsAddOpen(true)}
          >
            <Plus className="w-3 h-3" />
            Novo Contato
          </Button>
        </div>
      </aside>

      {/* Painel de detalhes — desktop */}
      <main className="hidden md:flex flex-1 overflow-y-auto flex-col bg-gray-50">
        {selectedContactId ? (
          <div className="max-w-lg mx-auto w-full py-10 px-8">
            <ContactDetail
              id={selectedContactId}
              onClose={() => setSelectedContactId(null)}
            />
          </div>
        ) : contacts && contacts.length === 0 && !search ? (
          <div className="flex flex-col items-center justify-center flex-1 text-center gap-4 px-8">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
              <Users className="w-6 h-6 text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 mb-1">Nenhum contato cadastrado</p>
              <p className="text-xs text-slate-500 max-w-xs">
                Clique em "Novo Contato" para adicionar o primeiro contato à agenda.
              </p>
            </div>
            <Button
              data-testid="button-adicionar-primeiro"
              size="sm"
              className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white"
              onClick={() => setIsAddOpen(true)}
            >
              <Plus className="w-3 h-3" />
              Novo Contato
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-center gap-2">
            <Users className="w-6 h-6 text-slate-300" />
            <p className="text-xs text-slate-400">Selecione um contato para ver os detalhes</p>
          </div>
        )}
      </main>

      {/* Dialog — Novo Contato */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Novo Contato</DialogTitle>
          </DialogHeader>
          <div className="mt-2">
            <ContactForm
              onSuccess={() => setIsAddOpen(false)}
              onCancel={() => setIsAddOpen(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Sheet — Mobile */}
      <Sheet
        open={selectedContactId !== null && !!isMobile}
        onOpenChange={(open) => !open && setSelectedContactId(null)}
      >
        <SheetContent className="w-full overflow-y-auto">
          <SheetHeader className="sr-only">
            <SheetTitle>Detalhes do Contato</SheetTitle>
          </SheetHeader>
          {selectedContactId && (
            <div className="pt-4">
              <ContactDetail
                id={selectedContactId}
                onClose={() => setSelectedContactId(null)}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
