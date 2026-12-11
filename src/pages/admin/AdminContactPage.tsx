import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Clock,
  Info,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input } from "@/components/ui/Input";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/context/ToastContext";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import {
  deleteContactInfoAdmin,
  fetchAllContactInfoAdmin,
  saveContactInfoAdmin,
} from "@/services/shopService";
import type { ContactIconType, ContactInfoInput, ContactInfoItem } from "@/types";

const ICON_OPTIONS: { value: ContactIconType; label: string; icon: typeof Phone }[] = [
  { value: "phone", label: "Téléphone", icon: Phone },
  { value: "email", label: "Email", icon: Mail },
  { value: "address", label: "Adresse / Dépôt", icon: MapPin },
  { value: "delivery", label: "Zones / Livraison", icon: Truck },
  { value: "hours", label: "Horaires", icon: Clock },
  { value: "other", label: "Autre information", icon: Info },
];

export function AdminContactPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<ContactInfoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ContactInfoItem | null>(null);

  const [iconType, setIconType] = useState<ContactIconType>("phone");
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [href, setHref] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAllContactInfoAdmin();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de charger les coordonnées.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreateModal = () => {
    setEditing(null);
    setIconType("phone");
    setTitle("");
    setValue("");
    setSubtitle("");
    setHref("");
    setSortOrder(String(items.length + 1));
    setIsActive(true);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: ContactInfoItem) => {
    setEditing(item);
    setIconType(item.iconType);
    setTitle(item.title);
    setValue(item.value);
    setSubtitle(item.subtitle ?? "");
    setHref(item.href ?? "");
    setSortOrder(String(item.sortOrder));
    setIsActive(item.isActive);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 2) {
      setFormError("Veuillez indiquer un titre (ex. Téléphone, Email, Adresse...).");
      return;
    }
    if (value.trim().length < 2) {
      setFormError("Veuillez indiquer la valeur principale de la coordonnée.");
      return;
    }

    const payload: ContactInfoInput = {
      iconType,
      title: title.trim(),
      value: value.trim(),
      subtitle: subtitle.trim() || null,
      href: href.trim() || null,
      sortOrder: Number.parseInt(sortOrder, 10) || 0,
      isActive,
    };

    setIsSaving(true);
    try {
      await saveContactInfoAdmin(payload, editing?.id);
      showToast(editing ? "Coordonnée mise à jour." : "Coordonnée ajoutée.");
      setModalOpen(false);
      await loadItems();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Impossible d'enregistrer cette coordonnée.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item: ContactInfoItem) => {
    const ok = window.confirm(
      `Supprimer définitivement la coordonnée « ${item.title} » ?`,
    );
    if (!ok) return;

    try {
      await deleteContactInfoAdmin(item.id);
      showToast("Coordonnée supprimée.");
      await loadItems();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Suppression impossible.",
        "error",
      );
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Coordonnées de la page Contact
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Ajoutez, modifiez ou supprimez les informations affichées dans « Nos coordonnées » sur la page Contact.
            </p>
          </div>
          <Button type="button" onClick={openCreateModal} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ajouter une coordonnée
          </Button>
        </div>

        {isLoading ? (
          <Card className="p-6 text-sm text-muted-foreground">
            Chargement des coordonnées...
          </Card>
        ) : error ? (
          <ErrorState message={error} onRetry={loadItems} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Phone className="h-6 w-6" aria-hidden="true" />}
            title="Aucune coordonnée configurée"
            description="Ajoutez un numéro de téléphone, un email ou une adresse pour l'afficher sur la page Contact."
            action={
              <Button type="button" onClick={openCreateModal}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Ajouter une coordonnée
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4">
            {items.map((item) => {
              const iconCfg =
                ICON_OPTIONS.find((opt) => opt.value === item.iconType) ??
                ICON_OPTIONS[ICON_OPTIONS.length - 1];
              const Icon = iconCfg.icon;

              return (
                <Card key={item.id} className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-bold text-foreground">{item.title}</h2>
                          <Badge variant={item.isActive ? "success" : "secondary"}>
                            {item.isActive ? "Visible" : "Masquée"}
                          </Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            Ordre : {item.sortOrder}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {item.value}
                        </p>
                        {item.subtitle && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {item.subtitle}
                          </p>
                        )}
                        {item.href && (
                          <p className="mt-1 break-all font-mono text-xs text-primary">
                            Lien : {item.href}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(item)}
                        className="min-h-10 flex-1 sm:min-h-9 sm:flex-none"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Modifier
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(item)}
                        className="min-h-10 flex-1 border-destructive/40 text-destructive hover:bg-destructive/10 sm:min-h-9 sm:flex-none"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Supprimer
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        >
          <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border bg-card p-5 shadow-xl sm:rounded-2xl sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
              <h2 id="contact-modal-title" className="text-xl font-bold text-foreground">
                {editing ? "Modifier la coordonnée" : "Ajouter une coordonnée"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer la fenêtre"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/40 bg-red-50 p-3 text-sm font-medium text-destructive"
                >
                  {formError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="contact-icon" label="Type d'icône" required>
                  <select
                    id="contact-icon"
                    value={iconType}
                    onChange={(e) => setIconType(e.target.value as ContactIconType)}
                    className="flex h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField id="contact-order" label="Ordre d'affichage">
                  <Input
                    id="contact-order"
                    type="number"
                    min="0"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                  />
                </FormField>
              </div>

              <FormField id="contact-title" label="Titre" required>
                <Input
                  id="contact-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex. Téléphone, WhatsApp, Siège social..."
                />
              </FormField>

              <FormField id="contact-value" label="Valeur principale" required>
                <Input
                  id="contact-value"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Ex. +33 6 00 00 00 00 ou contact@bois-premium.fr"
                />
              </FormField>

              <FormField id="contact-subtitle" label="Précision / Horaires (optionnel)">
                <Input
                  id="contact-subtitle"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Ex. Lun – Ven : 8h30 – 18h30"
                />
              </FormField>

              <FormField
                id="contact-href"
                label="Lien cliquable (optionnel)"
                hint="Ex. tel:+33600000000, mailto:contact@..., https://wa.me/..."
              >
                <Input
                  id="contact-href"
                  value={href}
                  onChange={(e) => setHref(e.target.value)}
                  placeholder="tel:+33..."
                />
              </FormField>

              <label className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                Visible sur la page Contact publique
              </label>

              <div className="flex justify-end gap-3 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Annuler
                </Button>
                <Button type="submit" isLoading={isSaving}>
                  {editing ? "Enregistrer" : "Ajouter"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
