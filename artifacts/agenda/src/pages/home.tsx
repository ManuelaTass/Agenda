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
import { ContactForm } from "@/components/contact-form";
import { ContactDetail } from "@/components/contact-detail";
import {
  Search,
  Plus,
  Download,
  Loader2,
  BookOpen,
  ArrowLeft,
  AlertTriangle,
  X,
  Users,
} from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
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

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

export default function Home() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState<number | null>(null);
  const [dismissedDuplicates, setDismissedDuplicates] = useState(false);
  const [showDuplicatesOnly, setShowDuplicatesOnly] = useState(false);

  const { data: contacts, isLoading } = useListContacts(
    { search: debouncedSearch || undefined },
    { query: { queryKey: getListContactsQueryKey({ search: debouncedSearch || undefined }) } }
  );

  const { data: allContacts } = useListContacts(
    {},
    { query: { queryKey: getListContactsQueryKey({}) } }
  );

  const { data: stats } = useGetContactStats({
    query: { queryKey: getGetContactStatsQueryKey() },
  });

  const duplicateIds = useMemo(() => {
    if (!allContacts) return new Set<number>();
    const emailMap = new Map<string, number>();
    const phoneMap = new Map<string, number>();
    const dupIds = new Set<number>();
    for (const c of allContacts) {
      if (c.email) {
        const key = c.email.toLowerCase();
        if (emailMap.has(key)) {
          dupIds.add(c.id);
          dupIds.add(emailMap.get(key)!);
        } else {
          emailMap.set(key, c.id);
        }
      }
      if (phoneMap.has(c.telefone)) {
        dupIds.add(c.id);
        dupIds.add(phoneMap.get(c.telefone)!);
      } else {
        phoneMap.set(c.telefone, c.id);
      }
    }
    return dupIds;
  }, [allContacts]);

  const hasDuplicates = duplicateIds.size > 0 && !dismissedDuplicates;

  const displayContacts = useMemo(() => {
    if (!contacts) return [];
    if (showDuplicatesOnly) return contacts.filter((c) => duplicateIds.has(c.id));
    return contacts;
  }, [contacts, duplicateIds, showDuplicatesOnly]);

  const groupedContacts = useMemo(() => {
    const groups: Record<string, typeof displayContacts> = {};
    for (const c of displayContacts) {
      const letter = c.nome[0]?.toUpperCase() || "#";
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(c);
    }
    return groups;
  }, [displayContacts]);

  const sortedLetters = useMemo(
    () => Object.keys(groupedContacts).sort(),
    [groupedContacts]
  );

  const handleDismiss = () => {
    setDismissedDuplicates(true);
    setShowDuplicatesOnly(false);
  };

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      {/* Sidebar de navegação */}
      <aside className="w-56 shrink-0 bg-slate-900 flex flex-col overflow-hidden border-r border-slate-700/40">
        <div className="h-12 flex items-center gap-2.5 px-4 border-b border-slate-700/60 shrink-0">
          <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" strokeWidth={2.5} />
          <span className="text-sm font-semibold text-white tracking-tight">Agenda Telefônica</span>
        </div>

        {stats && (
          <div className="px-4 py-2.5 border-b border-slate-700/60 shrink-0">
            <p className="text-[11px] text-slate-400">
              <span data-testid="text-total-contatos" className="font-semibold text-slate-200 text-xs">
                {stats.total}
              </span>{" "}
              contatos cadastrados
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              <span data-testid="text-contatos-recentes" className="font-semibold text-slate-400">
                {stats.todayCount}
              </span>{" "}
              adicionados hoje
            </p>
          </div>
        )}

        <div className="px-3 py-3 border-b border-slate-700/60 shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
            <Input
              data-testid="input-busca"
              placeholder="Buscar contato..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowDuplicatesOnly(false);
              }}
              className="pl-8 h-8 text-sm bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1" />

        <div className="px-3 py-3 border-t border-slate-700/60 flex flex-col gap-2 shrink-0">
          <Button
            data-testid="button-novo-contato"
            size="sm"
            className="w-full h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white border-0"
            onClick={() => setIsAddOpen(true)}
          >
            <Plus className="w-3 h-3" />
            Novo Contato
          </Button>
          <a
            data-testid="button-exportar-sql"
            href="/api/contacts/export"
            download="banco.sql"
            className="w-full inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded text-xs font-medium text-slate-400 border border-slate-700 hover:text-slate-200 hover:border-slate-600 transition-colors"
          >
            <Download className="w-3 h-3" />
            Exportar .sql
          </a>
        </div>
      </aside>

      {/* Área principal */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {selectedContactId ? (
          /* Painel de detalhes do contato */
          <div className="flex-1 overflow-y-auto bg-gray-50">
            <div className="max-w-lg mx-auto w-full py-8 px-8">
              <button
                onClick={() => setSelectedContactId(null)}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 mb-6 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar à lista de contatos
              </button>
              <ContactDetail
                id={selectedContactId}
                onClose={() => setSelectedContactId(null)}
              />
            </div>
          </div>
        ) : (
          /* Visão de tabela */
          <div className="flex-1 overflow-hidden flex flex-col">
            {/* Banner de duplicatas */}
            {hasDuplicates && (
              <div className="flex items-center gap-3 px-6 py-2.5 bg-blue-50 border-b border-blue-100 text-sm text-blue-800 shrink-0">
                <AlertTriangle className="w-4 h-4 text-blue-500 shrink-0" />
                <span className="flex-1 text-xs">
                  {duplicateIds.size} contato{duplicateIds.size !== 1 ? "s" : ""} com dados
                  duplicados encontrado{duplicateIds.size !== 1 ? "s" : ""}.
                  {showDuplicatesOnly && (
                    <span className="font-medium ml-1">Mostrando apenas duplicados.</span>
                  )}
                </span>
                <button
                  onClick={() => setShowDuplicatesOnly((v) => !v)}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline-offset-2 hover:underline transition-colors"
                >
                  {showDuplicatesOnly ? "Mostrar todos" : "Ver"}
                </button>
                <button
                  onClick={handleDismiss}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-900 underline-offset-2 hover:underline transition-colors ml-1"
                >
                  Dispensar
                </button>
                <button
                  onClick={handleDismiss}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Cabeçalho da tabela */}
            <div className="px-8 pt-6 pb-3 bg-white border-b shrink-0">
              <h1 className="text-lg font-semibold text-slate-800">
                Contatos{" "}
                <span className="text-slate-400 font-normal text-base">
                  ({showDuplicatesOnly ? duplicateIds.size : (stats?.total ?? displayContacts.length)})
                </span>
              </h1>
              {showDuplicatesOnly && (
                <p className="text-xs text-amber-600 mt-0.5">
                  Filtrando por contatos com e-mail ou telefone duplicados
                </p>
              )}
            </div>

            {/* Colunas */}
            <div className="bg-white border-b shrink-0">
              <div className="grid grid-cols-[2fr_2fr_1.5fr] px-8 py-2">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Nome</span>
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">E-mail</span>
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Telefone</span>
              </div>
            </div>

            {/* Linhas da tabela */}
            <div className="flex-1 overflow-y-auto bg-white">
              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                </div>
              ) : displayContacts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                    <Users className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-1">
                      {search
                        ? "Nenhum resultado encontrado"
                        : showDuplicatesOnly
                        ? "Nenhum contato duplicado"
                        : "Nenhum contato cadastrado"}
                    </p>
                    <p className="text-xs text-slate-400">
                      {search
                        ? `Sem resultados para "${search}"`
                        : showDuplicatesOnly
                        ? "Todos os contatos têm dados únicos"
                        : 'Clique em "Novo Contato" para começar'}
                    </p>
                  </div>
                  {!search && !showDuplicatesOnly && (
                    <Button
                      data-testid="button-adicionar-primeiro"
                      size="sm"
                      className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white mt-1"
                      onClick={() => setIsAddOpen(true)}
                    >
                      <Plus className="w-3 h-3" />
                      Novo Contato
                    </Button>
                  )}
                </div>
              ) : (
                sortedLetters.map((letter) => (
                  <div key={letter}>
                    {/* Separador de letra */}
                    <div className="px-8 py-1.5 bg-slate-50 border-y border-slate-100">
                      <span className="text-[11px] font-bold text-slate-400 tracking-widest select-none">
                        {letter}
                      </span>
                    </div>

                    {groupedContacts[letter]?.map((contact) => {
                      const isDuplicate = duplicateIds.has(contact.id);
                      return (
                        <button
                          key={contact.id}
                          data-testid={`button-contato-${contact.id}`}
                          onClick={() => setSelectedContactId(contact.id)}
                          className={cn(
                            "w-full grid grid-cols-[2fr_2fr_1.5fr] items-center px-8 py-3 text-left border-b border-slate-50 transition-colors",
                            isDuplicate
                              ? "hover:bg-amber-50/60 bg-amber-50/30"
                              : "hover:bg-slate-50"
                          )}
                        >
                          {/* Nome + avatar */}
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
                                getAvatarClass(contact.nome, false)
                              )}
                            >
                              {getInitials(contact.nome)}
                            </div>
                            <span className="text-sm font-medium text-slate-800 truncate">
                              {contact.nome}
                            </span>
                            {isDuplicate && (
                              <span className="shrink-0 text-[10px] font-semibold text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded">
                                Duplicado
                              </span>
                            )}
                          </div>

                          {/* E-mail */}
                          <div className="min-w-0 pr-4">
                            <span className="text-sm text-slate-500 truncate block">
                              {contact.email || (
                                <span className="italic text-slate-300">—</span>
                              )}
                            </span>
                          </div>

                          {/* Telefone */}
                          <div className="min-w-0">
                            <span className="text-sm text-slate-500 truncate block">
                              {contact.telefone}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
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
    </div>
  );
}
