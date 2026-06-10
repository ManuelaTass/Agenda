import { useState } from "react";
import { useListContacts, useGetContactStats, getListContactsQueryKey, getGetContactStatsQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ContactForm } from "@/components/contact-form";
import { ContactDetail } from "@/components/contact-detail";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Search, Plus, Users, Clock, Loader2, BookOpen, Download } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

export default function Home() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState<number | null>(null);

  const { data: contacts, isLoading: isLoadingContacts } = useListContacts(
    { search: debouncedSearch || undefined },
    { query: { queryKey: getListContactsQueryKey({ search: debouncedSearch || undefined }) } }
  );

  const { data: stats } = useGetContactStats({
    query: { queryKey: getGetContactStatsQueryKey() }
  });

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col font-sans selection:bg-primary/20 selection:text-primary">
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 text-primary">
            <BookOpen className="w-6 h-6" />
            <h1 className="font-serif text-xl md:text-2xl font-semibold tracking-tight text-foreground">
              Agenda Telefônica
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <a
              data-testid="button-exportar-sql"
              href="/api/contacts/export"
              download="agenda_telefonica.sql"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-full border border-border/60 bg-card text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exportar .sql</span>
            </a>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-novo-contato" className="gap-2 shadow-sm rounded-full px-5">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Novo Contato</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Adicionar Contato</DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                <ContactForm onSuccess={() => setIsAddOpen(false)} onCancel={() => setIsAddOpen(false)} />
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-8">

        {/* Seção de Estatísticas */}
        {stats && (
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">Total de Contatos</h3>
              </div>
              <p data-testid="text-total-contatos" className="text-3xl font-serif font-semibold">{stats.total}</p>
            </div>

            <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Clock className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">Adicionados Recentemente</h3>
              </div>
              <p data-testid="text-contatos-recentes" className="text-3xl font-serif font-semibold">{stats.recentCount}</p>
            </div>
          </div>
        )}

        {/* Seção de Busca e Lista */}
        <div className="flex flex-col gap-6 flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              data-testid="input-busca"
              placeholder="Buscar por nome, telefone ou e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-12 text-base rounded-full bg-card border-border/50 shadow-sm focus-visible:ring-primary/20"
            />
          </div>

          <div className="bg-card border border-border/50 rounded-2xl shadow-sm overflow-hidden flex-1 flex flex-col">
            {isLoadingContacts ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-muted-foreground">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary/50" />
                <p>Carregando contatos...</p>
              </div>
            ) : contacts && contacts.length > 0 ? (
              <ul className="divide-y divide-border/40">
                {contacts.map((contact) => {
                  const initials = contact.nome.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
                  return (
                    <li key={contact.id}>
                      <button
                        data-testid={`button-contato-${contact.id}`}
                        onClick={() => setSelectedContactId(contact.id)}
                        className="w-full text-left p-4 hover:bg-secondary/50 transition-colors flex items-center gap-4 group"
                      >
                        <div className="w-12 h-12 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-serif font-medium text-lg border border-border/50 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors">
                          {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-foreground text-base truncate">{contact.nome}</h3>
                          <p className="text-sm text-muted-foreground truncate">{contact.telefone}</p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-16 text-center">
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-serif font-medium mb-2">Nenhum contato encontrado</h3>
                <p className="text-muted-foreground max-w-sm">
                  {search
                    ? "Não encontramos ninguém com essa busca."
                    : "Sua agenda está vazia. Adicione um contato para começar."}
                </p>
                {!search && (
                  <Button
                    data-testid="button-adicionar-primeiro"
                    onClick={() => setIsAddOpen(true)}
                    className="mt-6 rounded-full"
                    variant="outline"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Primeiro Contato
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Painel de Detalhes do Contato */}
      <Sheet open={selectedContactId !== null} onOpenChange={(open) => !open && setSelectedContactId(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto sm:rounded-l-2xl border-l border-border/50">
          <SheetHeader className="sr-only">
            <SheetTitle>Detalhes do Contato</SheetTitle>
          </SheetHeader>
          {selectedContactId && (
            <div className="pt-6">
              <ContactDetail id={selectedContactId} onClose={() => setSelectedContactId(null)} />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
