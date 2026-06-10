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

export const getAvatarStyle = (name: string) => {
  const charCode = name.charCodeAt(0) || 0;
  const hues = [175, 200, 220, 280, 320, 340, 10];
  const h1 = hues[charCode % hues.length];
  const h2 = hues[(charCode + 1) % hues.length];
  return {
    background: `linear-gradient(135deg, hsl(${h1} 70% 50%), hsl(${h2} 70% 30%))`,
    color: 'white'
  };
};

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
      <header className="border-b border-border/40 bg-card/60 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 text-primary">
            <BookOpen className="w-7 h-7" />
            <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
              Agenda Telefônica
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <a
              data-testid="button-exportar-sql"
              href="/api/contacts/export"
              download="agenda_telefonica.sql"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-border/60 bg-card/50 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exportar .sql</span>
            </a>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-novo-contato" className="gap-2 shadow-lg shadow-primary/20 rounded-full px-6 h-10 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all duration-300">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline font-medium">Novo Contato</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] border-border/50 shadow-xl rounded-2xl">
              <DialogHeader>
                <DialogTitle className="font-serif text-3xl font-semibold">Adicionar Contato</DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                <ContactForm onSuccess={() => setIsAddOpen(false)} onCancel={() => setIsAddOpen(false)} />
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-6 py-10 flex flex-col gap-10">

        {/* Seção de Estatísticas */}
        {stats && (
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            <div className="bg-gradient-to-br from-card to-card/50 border border-border/60 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary shadow-inner">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total de Contatos</h3>
              </div>
              <p data-testid="text-total-contatos" className="text-4xl font-serif font-bold text-foreground">{stats.total}</p>
            </div>

            <div className="bg-gradient-to-br from-card to-card/50 border border-border/60 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary shadow-inner">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Adicionados Recentemente</h3>
              </div>
              <p data-testid="text-contatos-recentes" className="text-4xl font-serif font-bold text-foreground">{stats.recentCount}</p>
            </div>
          </div>
        )}

        {/* Seção de Busca e Lista */}
        <div className="flex flex-col gap-8 flex-1">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
            <Input
              data-testid="input-busca"
              placeholder="Buscar por nome, telefone ou e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 text-base rounded-full bg-card border-border/60 shadow-sm focus-visible:ring-primary/30 focus-visible:border-primary transition-all duration-300"
            />
          </div>

          <div className="bg-card border border-border/60 rounded-3xl shadow-sm overflow-hidden flex-1 flex flex-col">
            {isLoadingContacts ? (
              <div className="flex-1 flex flex-col items-center justify-center p-16 text-muted-foreground">
                <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary/60" />
                <p className="font-medium">Carregando contatos...</p>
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
                        className="w-full text-left p-5 hover:bg-secondary/40 transition-all duration-200 flex items-center gap-5 group"
                      >
                        <div 
                          className="w-14 h-14 rounded-full flex items-center justify-center font-serif font-semibold text-xl shadow-sm transition-transform group-hover:scale-105"
                          style={getAvatarStyle(contact.nome)}
                        >
                          {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground text-lg truncate group-hover:text-primary transition-colors">{contact.nome}</h3>
                          <p className="text-sm text-muted-foreground truncate font-medium">{contact.telefone}</p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-16 text-center">
                <div className="w-20 h-20 rounded-3xl bg-secondary/80 flex items-center justify-center mb-6 shadow-inner">
                  <Users className="w-10 h-10 text-muted-foreground/60" />
                </div>
                <h3 className="text-2xl font-serif font-bold mb-3">Nenhum contato encontrado</h3>
                <p className="text-muted-foreground max-w-sm text-base">
                  {search
                    ? "Não encontramos ninguém com essa busca."
                    : "Sua agenda está vazia. Adicione um contato para começar."}
                </p>
                {!search && (
                  <Button
                    data-testid="button-adicionar-primeiro"
                    onClick={() => setIsAddOpen(true)}
                    className="mt-8 rounded-full h-12 px-6 shadow-sm"
                    variant="outline"
                  >
                    <Plus className="w-5 h-5 mr-2" />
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
        <SheetContent className="w-full sm:max-w-md overflow-y-auto sm:rounded-l-3xl border-l border-border/50 shadow-2xl p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Detalhes do Contato</SheetTitle>
          </SheetHeader>
          {selectedContactId && (
            <div className="p-6 md:p-8">
              <ContactDetail id={selectedContactId} onClose={() => setSelectedContactId(null)} />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
