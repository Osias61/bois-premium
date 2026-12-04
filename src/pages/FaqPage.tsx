import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, HelpCircle, Package, ShoppingBag } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Commande & Paiement",
    question: "Pourquoi ne paie-t-on pas directement au moment de valider le panier ?",
    answer:
      "Chez Bois Premium, vous validez d'abord vos articles et vos coordonnées de livraison sans avance de frais. Vous recevez aussitôt votre récapitulatif par e-mail, puis notre équipe vérifie la disponibilité et les accès de livraison avant de vous envoyer manuellement votre lien de paiement sécurisé Stripe.",
  },
  {
    category: "Commande & Paiement",
    question: "Comment suivre l'avancement de ma commande ?",
    answer:
      "Cliquez sur « Suivi de commande » dans le menu en haut du site, puis renseignez votre numéro de commande (qui commence par BP, présent dans votre e-mail de confirmation) et l'adresse e-mail utilisée lors de l'achat.",
  },
  {
    category: "Livraison",
    question: "La livraison est-elle vraiment offerte ?",
    answer:
      "Oui, la livraison est offerte (0,00 €) partout en France métropolitaine sur toutes nos palettes filmées. Nos livraisons sont expédiées sous 48 h ouvrées avec prise de rendez-vous téléphonique.",
  },
  {
    category: "Livraison",
    question: "Comment la palette est-elle déposée chez moi ?",
    answer:
      "La palette filmée est livrée avec un hayon et un transpalette afin d'être déposée au plus près de votre domicile ou de votre garage (sur sol dur et plat). Pensez à préciser toute contrainte d'accès (largeur de portail, rue étroite) dans les notes de livraison lors du passage de commande.",
  },
  {
    category: "Qualité du bois",
    question: "Le bois est-il sec et prêt à brûler immédiatement ?",
    answer:
      "Oui. Nos mélanges de feuillus durs (chêne, charme, hêtre, frêne) ont un taux d'humidité contrôlé ≤ 20 %, et nos palettes 100 % hêtre séchées au four descendent ≤ 18 %. Le bois s'allume rapidement sans fumée excessive ni encrassement.",
  },
  {
    category: "Qualité du bois",
    question: "Quelle longueur de bûches choisir pour mon poêle ou ma cheminée ?",
    answer:
      "Mesurez l'intérieur de votre foyer et retirez quelques centimètres pour manipuler les bûches facilement : 25 cm et 30 cm pour les poêles compacts, 33 cm et 40 cm pour la majorité des poêles et inserts, 45 cm et 50 cm pour les grands foyers, et 1 m pour les chaudières ou la recoupe.",
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <SiteLayout>
      <section className="border-b border-border bg-secondary/50 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Badge variant="default" className="mb-3">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Questions fréquentes
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Foire aux questions — Bois Premium
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Retrouvez toutes les réponses concernant la qualité de notre bois sec, la
            livraison offerte en palette et le paiement via lien sécurisé Stripe.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <Card key={item.question} className="overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/50"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-primary">
                      {item.category}
                    </span>
                    <span className="mt-0.5 block font-serif text-base font-semibold text-foreground sm:text-lg">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-180 text-primary",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    className="border-t border-border bg-secondary/25 px-5 py-4 text-sm leading-relaxed text-muted-foreground"
                  >
                    {item.answer}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <Card className="mt-10 flex flex-col items-center justify-between gap-4 bg-secondary/40 p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Prêt à commander ou à vérifier votre colis ?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Accédez directement au catalogue ou au suivi de votre commande.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/suivi-commande"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
            >
              <Package className="h-4 w-4 text-primary" aria-hidden="true" />
              Suivre une commande
            </Link>
            <Link
              to="/"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Voir le catalogue
            </Link>
          </div>
        </Card>
      </section>
    </SiteLayout>
  );
}
